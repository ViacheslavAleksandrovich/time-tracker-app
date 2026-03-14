import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@time-tracking-app/database';
import { Prisma } from '@time-tracking-app/database';
import { format } from 'date-fns';

import { PROJECT_NOT_FOUND } from '../projects/constants/project.constants';
import {
  DAILY_LIMIT_EXCEEDED,
  MAX_HOURS_PER_DAY,
  TIME_LOG_ACCESS_DENIED,
  TIME_LOG_NOT_FOUND,
} from './constants/time-logs.constants';
import { BulkSaveTimeLogsDto } from './dto/bulk-save-time-logs.dto';
import { CreateTimeLogDto } from './dto/create-time-log.dto';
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

  private async assertProjectsExist(projectIds: string[]) {
    const unique = [...new Set(projectIds)];
    for (const id of unique) {
      await this.assertProjectExists(id);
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
