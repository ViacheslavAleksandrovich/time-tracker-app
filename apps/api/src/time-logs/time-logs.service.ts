import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@time-tracking-app/database';
import { Prisma } from '@time-tracking-app/database';
import {
  eachDayOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isWeekend,
  startOfMonth,
} from 'date-fns';

import { PROJECT_NOT_FOUND } from '../projects/constants/project.constants';
import {
  DAILY_LIMIT_EXCEEDED,
  MAX_HOURS_PER_DAY,
  TIME_LOG_ACCESS_DENIED,
  TIME_LOG_NOT_FOUND,
} from './constants/time-logs.constants';
import { BulkSaveTimeLogsDto } from './dto/bulk-save-time-logs.dto';
import { CreateTimeLogDto } from './dto/create-time-log.dto';
import { GetTeamReportQueryDto } from './dto/get-team-report-query.dto';
import { GetTimeLogsQueryDto } from './dto/get-time-logs-query.dto';
import { UpdateTimeLogDto } from './dto/update-time-log.dto';

@Injectable()
export class TimeLogsService {
  private readonly logger = new Logger(TimeLogsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateTimeLogDto) {
    const date = new Date(dto.date);

    await this.assertProjectExists(dto.projectId);
    await this.assertDailyLimitNotExceeded(userId, date, dto.hours);

    const timeLog = await this.prisma.timeLog.create({
      data: {
        userId,
        projectId: dto.projectId,
        date,
        hours: new Prisma.Decimal(dto.hours),
        description: dto.description,
      },
      include: this.defaultInclude(),
    });

    this.logger.log(`[CREATE] TimeLog ${timeLog.id} for user ${userId} on ${dto.date}`);

    return timeLog;
  }

  async findAll(query: GetTimeLogsQueryDto) {
    const { userId, projectId, from, to } = query;

    const where: Prisma.TimeLogWhereInput = {
      ...(userId && { userId }),
      ...(projectId && { projectId }),
      ...(from || to
        ? {
            date: {
              ...(from && { gte: new Date(from) }),
              ...(to && { lte: new Date(to) }),
            },
          }
        : {}),
    };

    return this.prisma.timeLog.findMany({
      where,
      include: this.defaultInclude(),
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findMine(userId: string, query: GetTimeLogsQueryDto) {
    const { projectId, from, to } = query;

    const where: Prisma.TimeLogWhereInput = {
      userId,
      ...(projectId && { projectId }),
      ...(from || to
        ? {
            date: {
              ...(from && { gte: new Date(from) }),
              ...(to && { lte: new Date(to) }),
            },
          }
        : {}),
    };

    return this.prisma.timeLog.findMany({
      where,
      include: this.defaultInclude(),
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: string, requestingUserId: string) {
    const timeLog = await this.prisma.timeLog.findUnique({
      where: { id },
      include: this.defaultInclude(),
    });

    if (!timeLog) {
      throw new NotFoundException(TIME_LOG_NOT_FOUND);
    }

    if (timeLog.userId !== requestingUserId) {
      throw new ForbiddenException(TIME_LOG_ACCESS_DENIED);
    }

    return timeLog;
  }

  async update(id: string, userId: string, dto: UpdateTimeLogDto) {
    const existing = await this.findOne(id, userId);

    const newDate = dto.date ? new Date(dto.date) : existing.date;
    const newHours = dto.hours ?? Number(existing.hours);

    if (dto.date || dto.hours !== undefined) {
      await this.assertDailyLimitNotExceeded(userId, newDate, newHours, id);
    }

    if (dto.projectId) {
      await this.assertProjectExists(dto.projectId);
    }

    const timeLog = await this.prisma.timeLog.update({
      where: { id },
      data: {
        ...(dto.projectId && { projectId: dto.projectId }),
        ...(dto.date && { date: newDate }),
        ...(dto.hours !== undefined && { hours: new Prisma.Decimal(dto.hours) }),
        ...(dto.description !== undefined && { description: dto.description }),
      },
      include: this.defaultInclude(),
    });

    this.logger.log(`[UPDATE] TimeLog ${id} updated by user ${userId}`);

    return timeLog;
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);

    await this.prisma.timeLog.delete({ where: { id } });

    this.logger.log(`[DELETE] TimeLog ${id} deleted by user ${userId}`);
  }

  async bulkSave(userId: string, dto: BulkSaveTimeLogsDto) {
    await this.assertProjectsExist(dto.create.map(item => item.projectId));

    const deletedIds = new Set(dto.delete.map(item => item.id));
    const updatedIds = new Set(dto.update.map(item => item.id));

    const conflict = dto.update.find(item => deletedIds.has(item.id));
    if (conflict) {
      throw new BadRequestException(
        `Log id ${conflict.id} appears in both update and delete — operation is ambiguous`
      );
    }

    await this.assertBulkDailyLimits(userId, dto, deletedIds, updatedIds);

    await this.prisma.$transaction(async tx => {
      if (deletedIds.size > 0) {
        await tx.timeLog.deleteMany({
          where: { id: { in: [...deletedIds] }, userId },
        });
      }

      for (const item of dto.update) {
        const existing = await tx.timeLog.findUnique({ where: { id: item.id } });
        if (!existing) {
          throw new NotFoundException(`${TIME_LOG_NOT_FOUND}: ${item.id}`);
        }
        if (existing.userId !== userId) {
          throw new ForbiddenException(TIME_LOG_ACCESS_DENIED);
        }
        await tx.timeLog.update({
          where: { id: item.id },
          data: {
            hours: new Prisma.Decimal(item.hours),
            description: item.description,
          },
        });
      }

      for (const item of dto.create) {
        await tx.timeLog.create({
          data: {
            userId,
            projectId: item.projectId,
            date: new Date(item.date),
            hours: new Prisma.Decimal(item.hours),
            description: item.description,
          },
        });
      }
    });

    this.logger.log(
      `[BULK SAVE] User ${userId}: ${dto.create.length} created, ${dto.update.length} updated, ${dto.delete.length} deleted`
    );

    return {
      created: dto.create.length,
      updated: dto.update.length,
      deleted: dto.delete.length,
    };
  }

  async getDailySummary(userId: string, date: string) {
    const targetDate = new Date(date);

    const logs = await this.prisma.timeLog.findMany({
      where: {
        userId,
        date: targetDate,
      },
      include: this.defaultInclude(),
      orderBy: { createdAt: 'asc' },
    });

    const totalHours = logs.reduce((sum, log) => sum + Number(log.hours), 0);

    return {
      date,
      userId,
      totalHours,
      remainingHours: Math.max(0, MAX_HOURS_PER_DAY - totalHours),
      logs,
    };
  }

  async getManagerReport(userId: string, from?: string, to?: string) {
    const where: Prisma.TimeLogWhereInput = {
      userId,
      ...(from || to
        ? {
            date: {
              ...(from && { gte: new Date(from) }),
              ...(to && { lte: new Date(to) }),
            },
          }
        : {}),
    };

    const logs = await this.prisma.timeLog.findMany({
      where,
      select: {
        date: true,
        hours: true,
      },
    });

    const byDate = new Map<string, number>();
    for (const log of logs) {
      const key = format(log.date, 'yyyy-MM-dd');
      byDate.set(key, (byDate.get(key) ?? 0) + Number(log.hours));
    }

    return {
      userId,
      loggedDates: Object.fromEntries(byDate),
    };
  }

  async getTeamReport(query: GetTeamReportQueryDto) {
    const now = new Date();
    const year = query.year ?? now.getFullYear();
    const month = query.month ?? now.getMonth() + 1;

    const monthStart = startOfMonth(new Date(year, month - 1, 1));
    const monthEnd = endOfMonth(monthStart);

    const weekStarts = eachWeekOfInterval(
      { start: monthStart, end: monthEnd },
      { weekStartsOn: 1 }
    );

    const weeks = weekStarts.map((weekStart, index) => {
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      const clampedStart = weekStart < monthStart ? monthStart : weekStart;
      const clampedEnd = weekEnd > monthEnd ? monthEnd : weekEnd;

      const workingHours =
        eachDayOfInterval({ start: clampedStart, end: clampedEnd }).filter(d => !isWeekend(d))
          .length * 8;

      return {
        index: index + 1,
        start: clampedStart,
        end: clampedEnd,
        workingHours,
      };
    });

    const totalMonthWorkingHours = weeks.reduce((sum, w) => sum + w.workingHours, 0);

    const timeLogs = await this.prisma.timeLog.findMany({
      where: {
        date: { gte: monthStart, lte: monthEnd },
      },
      select: {
        userId: true,
        projectId: true,
        date: true,
        hours: true,
      },
    });

    const ptoLogs = await this.prisma.ptoLog.findMany({
      where: {
        date: { gte: monthStart, lte: monthEnd },
      },
      select: {
        userId: true,
        hours: true,
      },
    });

    const uniqueProjectIds = [...new Set(timeLogs.map(l => l.projectId))];
    const projectsRaw =
      uniqueProjectIds.length > 0
        ? await this.prisma.project.findMany({
            where: { id: { in: uniqueProjectIds } },
            select: {
              id: true,
              name: true,
              emoji: true,
              avatarUrl: true,
              isBillable: true,
              projectManager: {
                select: {
                  id: true,
                  realName: true,
                  avatarUrl: true,
                },
              },
            },
          })
        : [];
    const projectsMap = new Map(projectsRaw.map(p => [p.id, p]));

    const users = await this.prisma.user.findMany({
      where: {
        isActive: true,
        timeLogs: {
          some: { date: { gte: monthStart, lte: monthEnd } },
        },
      },
      select: {
        id: true,
        realName: true,
        avatarUrl: true,
        workFormat: true,
      },
    });

    const searchLower = query.search?.toLowerCase();

    const ptoByUser = new Map<string, number>();
    for (const log of ptoLogs) {
      ptoByUser.set(log.userId, (ptoByUser.get(log.userId) ?? 0) + Number(log.hours));
    }

    type WeekHoursMap = Map<number, number>;
    type ProjectHoursMap = Map<string, WeekHoursMap>;
    const hoursMap = new Map<string, ProjectHoursMap>();
    const logsByUser = new Map<string, Set<string>>();

    for (const log of timeLogs) {
      const logDate = log.date;
      const weekIndex = weeks.findIndex(w => logDate >= w.start && logDate <= w.end);
      if (weekIndex === -1) continue;

      if (!hoursMap.has(log.userId)) {
        hoursMap.set(log.userId, new Map());
      }
      const userMap = hoursMap.get(log.userId)!;

      if (!userMap.has(log.projectId)) {
        userMap.set(log.projectId, new Map());
      }
      const projectMap = userMap.get(log.projectId)!;

      const weekNumber = weekIndex + 1;
      projectMap.set(weekNumber, (projectMap.get(weekNumber) ?? 0) + Number(log.hours));

      if (!logsByUser.has(log.userId)) {
        logsByUser.set(log.userId, new Set());
      }
      logsByUser.get(log.userId)!.add(log.projectId);
    }

    const result = users
      .map(user => {
        const userProjectIds = logsByUser.get(user.id) ?? new Set<string>();

        const projects = [...userProjectIds]
          .map(projectId => {
            const projectInfo = projectsMap.get(projectId);
            if (!projectInfo) return null;

            const weekHours: Record<number, number> = {};
            let perProjectTotal = 0;

            for (const week of weeks) {
              const hours = hoursMap.get(user.id)?.get(projectId)?.get(week.index) ?? 0;
              weekHours[week.index] = hours;
              perProjectTotal += hours;
            }

            return {
              projectId,
              projectName: projectInfo.name,
              projectEmoji: projectInfo.emoji,
              projectAvatarUrl: projectInfo.avatarUrl,
              isBillable: projectInfo.isBillable,
              weekHours,
              perProjectTotal,
              pm: projectInfo.projectManager
                ? {
                    id: projectInfo.projectManager.id,
                    name: projectInfo.projectManager.realName,
                    avatarUrl: projectInfo.projectManager.avatarUrl,
                  }
                : null,
            };
          })
          .filter(Boolean);

        if (projects.length === 0) return null;

        const totalHours = projects.reduce((sum, p) => sum + (p?.perProjectTotal ?? 0), 0);
        const roundedTotalHours = Math.round(totalHours);
        const ptoHours = ptoByUser.get(user.id) ?? 0;
        const billableHours = projects.reduce(
          (sum, p) => sum + (p?.isBillable ? (p?.perProjectTotal ?? 0) : 0),
          0
        );
        const nonBillableHours = projects.reduce(
          (sum, p) => sum + (!p?.isBillable ? (p?.perProjectTotal ?? 0) : 0),
          0
        );
        const employedTimePercent =
          totalMonthWorkingHours > 0
            ? Math.round((roundedTotalHours / totalMonthWorkingHours) * 100)
            : 0;

        if (searchLower) {
          const nameMatch = user.realName?.toLowerCase().includes(searchLower);
          const projectMatch = projects.some(p =>
            p?.projectName.toLowerCase().includes(searchLower)
          );
          const pmMatch = projects.some(p => p?.pm?.name?.toLowerCase().includes(searchLower));
          if (!nameMatch && !projectMatch && !pmMatch) return null;
        }

        return {
          userId: user.id,
          name: user.realName,
          avatarUrl: user.avatarUrl,
          workFormat: user.workFormat,
          totalHours: roundedTotalHours,
          ptoHours,
          employedTimePercent,
          billableHours: Math.round(billableHours * 10) / 10,
          nonBillableHours: Math.round(nonBillableHours * 10) / 10,
          projects,
        };
      })
      .filter(Boolean);

    return {
      year,
      month,
      weeks: weeks.map(w => ({
        index: w.index,
        start: format(w.start, 'yyyy-MM-dd'),
        end: format(w.end, 'yyyy-MM-dd'),
        workingHours: w.workingHours,
      })),
      employees: result,
      totalMonthWorkingHours,
    };
  }

  private async assertProjectsExist(projectIds: string[]) {
    const unique = [...new Set(projectIds)];
    const found = await this.prisma.project.findMany({
      where: { id: { in: unique } },
      select: { id: true },
    });
    if (found.length !== unique.length) {
      throw new NotFoundException(PROJECT_NOT_FOUND);
    }
  }

  private async assertBulkDailyLimits(
    userId: string,
    dto: BulkSaveTimeLogsDto,
    deletedIds: Set<string>,
    updatedIds: Set<string>
  ) {
    const updateIds = dto.update.map(item => item.id);
    const existingUpdated =
      updateIds.length > 0
        ? await this.prisma.timeLog.findMany({
            where: { id: { in: updateIds } },
            select: { id: true, date: true },
          })
        : [];

    const updateDateMap = new Map(existingUpdated.map(log => [log.id, log.date]));

    const affectedDates = new Set([
      ...dto.create.map(item => item.date),
      ...existingUpdated.map(log => log.date.toISOString().slice(0, 10)),
    ]);

    for (const date of affectedDates) {
      const targetDate = new Date(date);

      const existingLogs = await this.prisma.timeLog.findMany({
        where: { userId, date: targetDate },
        select: { id: true, hours: true },
      });

      const baseHours = existingLogs
        .filter(log => !deletedIds.has(log.id) && !updatedIds.has(log.id))
        .reduce((sum, log) => sum + Number(log.hours), 0);

      const updatedHours = dto.update
        .filter(item => updateDateMap.get(item.id)?.toISOString().slice(0, 10) === date)
        .reduce((sum, item) => sum + item.hours, 0);

      const createdHours = dto.create
        .filter(item => item.date === date)
        .reduce((sum, item) => sum + item.hours, 0);

      const newTotal = baseHours + updatedHours + createdHours;

      if (newTotal > MAX_HOURS_PER_DAY) {
        throw new BadRequestException(
          `${DAILY_LIMIT_EXCEEDED} for ${date}. Already logged: ${baseHours}h, trying to add/update: ${updatedHours + createdHours}h, total would be: ${newTotal}h`
        );
      }
    }
  }

  private async assertProjectExists(projectId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException(PROJECT_NOT_FOUND);
    }
  }

  private async assertDailyLimitNotExceeded(
    userId: string,
    date: Date,
    additionalHours: number,
    excludeLogId?: string
  ) {
    const aggregate = await this.prisma.timeLog.aggregate({
      where: {
        userId,
        date,
        ...(excludeLogId && { id: { not: excludeLogId } }),
      },
      _sum: { hours: true },
    });

    const alreadyLogged = Number(aggregate._sum.hours ?? 0);
    const newTotal = alreadyLogged + additionalHours;

    if (newTotal > MAX_HOURS_PER_DAY) {
      throw new BadRequestException(
        `${DAILY_LIMIT_EXCEEDED}. Already logged: ${alreadyLogged}h, trying to add: ${additionalHours}h, total would be: ${newTotal}h`
      );
    }
  }

  private defaultInclude() {
    return {
      project: {
        select: {
          id: true,
          name: true,
          emoji: true,
          avatarUrl: true,
        },
      },
    } as const;
  }
}
