import { Inject, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@time-tracking-app/database';
import {
  eachDayOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  endOfWeek,
  isWeekend,
  startOfMonth,
} from 'date-fns';
import OpenAI from 'openai';

import { OPENAI_CLIENT } from './ai.tokens';
import {
  FULL_TIME_HOURS_PER_DAY,
  MAX_TOOL_RESULTS,
  OPENAI_MODEL,
  PART_TIME_HOURS_PER_DAY,
  SCORING_SYSTEM_PROMPT,
  SCORING_WEIGHTS,
} from './constants/ai.constants';
import {
  EmployeeSearchResult,
  EmployeeWorkloadResult,
  PagedResult,
  ProjectSearchResult,
  ProjectTeamResponse,
  ScoringResponse,
} from './types/ai.types';

function calcMonthWorkingHours(monthStart: Date, monthEnd: Date, hoursPerDay: number): number {
  const weekStarts = eachWeekOfInterval({ start: monthStart, end: monthEnd }, { weekStartsOn: 1 });
  return weekStarts.reduce((sum, weekStart) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
    const clampedStart = weekStart < monthStart ? monthStart : weekStart;
    const clampedEnd = weekEnd > monthEnd ? monthEnd : weekEnd;
    const workingDays = eachDayOfInterval({ start: clampedStart, end: clampedEnd }).filter(
      d => !isWeekend(d)
    ).length;
    return sum + workingDays * hoursPerDay;
  }, 0);
}

function calcWorkloadMetrics(
  totalHours: number,
  ptoHours: number,
  billableHours: number,
  nonBillableHours: number,
  totalMonthWorkingHours: number
): {
  employedTimePercent: number;
  overtimeHours: number;
  overtimePercent: number;
  billablePercent: number;
  nonBillablePercent: number;
  ptoPercent: number;
  untrackedPercent: number;
  freeHours: number;
} {
  if (totalMonthWorkingHours <= 0) {
    return {
      employedTimePercent: 0,
      overtimeHours: 0,
      overtimePercent: 0,
      billablePercent: 0,
      nonBillablePercent: 0,
      ptoPercent: 0,
      untrackedPercent: 0,
      freeHours: 0,
    };
  }

  const employedTimePercent = Math.round((totalHours / totalMonthWorkingHours) * 100);
  const overtimeHours = Math.max(0, totalHours - totalMonthWorkingHours);
  const overtimePercent = Math.round((overtimeHours / totalMonthWorkingHours) * 100);

  const normTotal = Math.min(totalHours, totalMonthWorkingHours);
  const normFactor = totalHours > 0 ? normTotal / totalHours : 0;
  const billableNorm = billableHours * normFactor;
  const nonBillableNorm = nonBillableHours * normFactor;

  const billablePercent = Math.round((billableNorm / totalMonthWorkingHours) * 100);
  const nonBillablePercent = Math.round((nonBillableNorm / totalMonthWorkingHours) * 100);
  const ptoPercent = Math.round((ptoHours / totalMonthWorkingHours) * 100);

  const untrackedPercent = Math.max(0, 100 - employedTimePercent - ptoPercent);
  const freeHours = Math.max(0, totalMonthWorkingHours - totalHours - ptoHours);

  return {
    employedTimePercent,
    overtimeHours,
    overtimePercent,
    billablePercent,
    nonBillablePercent,
    ptoPercent,
    untrackedPercent,
    freeHours,
  };
}

@Injectable()
export class AiToolsService {
  private readonly logger = new Logger(AiToolsService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject(OPENAI_CLIENT) private readonly openai: OpenAI
  ) {}

  async searchEmployees(params: {
    skill?: string;
    technologyType?: string;
    workFormat?: string;
    year?: number;
    month?: number;
    allSkills?: boolean;
  }): Promise<PagedResult<EmployeeSearchResult>> {
    const { skill, technologyType, workFormat, allSkills } = params;
    const now = new Date();
    const year = params.year ?? now.getFullYear();
    const month = params.month ?? now.getMonth() + 1;

    const monthStart = startOfMonth(new Date(year, month - 1, 1));
    const monthEnd = endOfMonth(monthStart);

    const fullTimeMonthHours = calcMonthWorkingHours(monthStart, monthEnd, FULL_TIME_HOURS_PER_DAY);
    const partTimeMonthHours = calcMonthWorkingHours(monthStart, monthEnd, PART_TIME_HOURS_PER_DAY);

    const users = await this.prisma.user.findMany({
      where: {
        isActive: true,
        ...(workFormat && { workFormat: workFormat as never }),
        ...(skill || technologyType
          ? {
              technologies: {
                some: {
                  technology: {
                    ...(skill && { name: { contains: skill, mode: 'insensitive' } }),
                    ...(technologyType && { type: technologyType as never }),
                  },
                },
              },
            }
          : {}),
      },
      select: {
        id: true,
        realName: true,
        email: true,
        workFormat: true,
        status: true,
        technologies: {
          where: allSkills
            ? {}
            : {
                ...(skill
                  ? {
                      technology: {
                        name: { contains: skill, mode: 'insensitive' },
                      },
                    }
                  : {}),
              },
          select: {
            rating: true,
            technology: { select: { name: true, type: true } },
          },
          orderBy: { rating: 'desc' },
        },
        projects: {
          where: {
            status: 'ACTIVE',
            project: { status: 'IN_PROGRESS' },
          },
          select: {
            project: {
              select: {
                name: true,
                domain: true,
                projectManager: { select: { realName: true } },
              },
            },
          },
        },
      },
      orderBy: { realName: 'asc' },
    });

    if (users.length === 0) return { results: [], totalCount: 0, limited: false };

    const userIds = users.map(u => u.id);

    const timeLogs = await this.prisma.timeLog.findMany({
      where: {
        userId: { in: userIds },
        date: { gte: monthStart, lte: monthEnd },
      },
      select: { userId: true, projectId: true, hours: true },
    });

    const ptoLogs = await this.prisma.ptoLog.findMany({
      where: {
        userId: { in: userIds },
        date: { gte: monthStart, lte: monthEnd },
      },
      select: { userId: true, hours: true },
    });

    const uniqueProjectIds = [...new Set(timeLogs.map(l => l.projectId))];
    const projectsRaw =
      uniqueProjectIds.length > 0
        ? await this.prisma.project.findMany({
            where: { id: { in: uniqueProjectIds } },
            select: { id: true, name: true, isBillable: true },
          })
        : [];
    const projectIsBillableMap = new Map(projectsRaw.map(p => [p.id, p.isBillable]));
    const projectNameMap = new Map(projectsRaw.map(p => [p.id, p.name]));

    const hoursMap = new Map<string, Map<string, number>>();
    for (const log of timeLogs) {
      if (!hoursMap.has(log.userId)) hoursMap.set(log.userId, new Map());
      const userMap = hoursMap.get(log.userId)!;
      userMap.set(log.projectId, (userMap.get(log.projectId) ?? 0) + Number(log.hours));
    }

    const ptoByUser = new Map<string, number>();
    for (const log of ptoLogs) {
      ptoByUser.set(log.userId, (ptoByUser.get(log.userId) ?? 0) + Number(log.hours));
    }

    const allResults = users.map(u => {
      const userProjectMap = hoursMap.get(u.id) ?? new Map<string, number>();
      const isPartTime = u.workFormat === 'PART_TIME';
      const totalMonthWorkingHours = isPartTime ? partTimeMonthHours : fullTimeMonthHours;

      const billableHours = [...userProjectMap.entries()].reduce((sum, [pid, h]) => {
        return projectIsBillableMap.get(pid) ? sum + h : sum;
      }, 0);
      const nonBillableHours = [...userProjectMap.entries()].reduce((sum, [pid, h]) => {
        return projectIsBillableMap.get(pid) ? sum : sum + h;
      }, 0);
      const totalHours = billableHours + nonBillableHours;
      const ptoHours = ptoByUser.get(u.id) ?? 0;

      const metrics = calcWorkloadMetrics(
        totalHours,
        ptoHours,
        billableHours,
        nonBillableHours,
        totalMonthWorkingHours
      );

      const perProjectHours = [...userProjectMap.entries()].map(([pid, hours]) => ({
        projectName: projectNameMap.get(pid) ?? pid,
        hours,
      }));

      return {
        name: u.realName ?? u.email ?? 'Unknown',
        workFormat: u.workFormat,
        status: u.status,
        skills:
          u.technologies.length > 0
            ? u.technologies.map(ut => ({
                name: ut.technology.name,
                type: ut.technology.type,
                rating: ut.rating,
              }))
            : [],
        activeProjects: u.projects.map(up => ({
          name: up.project.name,
          domain: up.project.domain,
          pm: up.project.projectManager?.realName ?? null,
        })),
        employedTimePercent: metrics.employedTimePercent,
        totalHours,
        totalMonthWorkingHours,
        freeHours: metrics.freeHours,
        billablePercent: metrics.billablePercent,
        nonBillablePercent: metrics.nonBillablePercent,
        ptoHours,
        ptoPercent: metrics.ptoPercent,
        untrackedPercent: metrics.untrackedPercent,
        overtimeHours: metrics.overtimeHours,
        overtimePercent: metrics.overtimePercent,
        perProjectHours,
      };
    });

    return {
      results: allResults.slice(0, MAX_TOOL_RESULTS),
      totalCount: allResults.length,
      limited: allResults.length > MAX_TOOL_RESULTS,
    };
  }

  async getEmployeeWorkload(params: {
    year?: number;
    month?: number;
    nameFilter?: string;
    workFormat?: string;
    domain?: string;
  }): Promise<PagedResult<EmployeeWorkloadResult>> {
    const now = new Date();
    const year = params.year ?? now.getFullYear();
    const month = params.month ?? now.getMonth() + 1;

    const monthStart = startOfMonth(new Date(year, month - 1, 1));
    const monthEnd = endOfMonth(monthStart);

    const fullTimeMonthHours = calcMonthWorkingHours(monthStart, monthEnd, FULL_TIME_HOURS_PER_DAY);
    const partTimeMonthHours = calcMonthWorkingHours(monthStart, monthEnd, PART_TIME_HOURS_PER_DAY);

    let targetUserIds: string[] | null = null;
    if (params.nameFilter) {
      const matchedUsers = await this.prisma.user.findMany({
        where: {
          isActive: true,
          realName: { contains: params.nameFilter, mode: 'insensitive' },
          ...(params.workFormat && { workFormat: params.workFormat as never }),
        },
        select: { id: true },
      });
      targetUserIds = matchedUsers.map(u => u.id);
      if (targetUserIds.length === 0) {
        return { results: [], totalCount: 0, limited: false };
      }
    }

    const timeLogs = await this.prisma.timeLog.findMany({
      where: {
        date: { gte: monthStart, lte: monthEnd },
        ...(targetUserIds && { userId: { in: targetUserIds } }),
      },
      select: { userId: true, projectId: true, hours: true },
    });

    const ptoLogs = await this.prisma.ptoLog.findMany({
      where: {
        date: { gte: monthStart, lte: monthEnd },
        ...(targetUserIds && { userId: { in: targetUserIds } }),
      },
      select: { userId: true, hours: true },
    });

    const uniqueProjectIds = [...new Set(timeLogs.map(l => l.projectId))];
    const projectsRaw =
      uniqueProjectIds.length > 0
        ? await this.prisma.project.findMany({
            where: { id: { in: uniqueProjectIds } },
            select: {
              id: true,
              name: true,
              domain: true,
              isBillable: true,
              projectManager: { select: { realName: true } },
            },
          })
        : [];
    const projectsMap = new Map(projectsRaw.map(p => [p.id, p]));

    const hoursMap = new Map<string, Map<string, number>>();
    for (const log of timeLogs) {
      if (!hoursMap.has(log.userId)) hoursMap.set(log.userId, new Map());
      const userMap = hoursMap.get(log.userId)!;
      userMap.set(log.projectId, (userMap.get(log.projectId) ?? 0) + Number(log.hours));
    }

    const ptoByUser = new Map<string, number>();
    for (const log of ptoLogs) {
      ptoByUser.set(log.userId, (ptoByUser.get(log.userId) ?? 0) + Number(log.hours));
    }

    let userIdsToQuery: string[];
    if (targetUserIds) {
      userIdsToQuery = targetUserIds;
    } else {
      const userIdsWithLogs = new Set([...hoursMap.keys(), ...ptoByUser.keys()]);
      if (userIdsWithLogs.size === 0) {
        return { results: [], totalCount: 0, limited: false };
      }
      userIdsToQuery = [...userIdsWithLogs];
    }

    const users = await this.prisma.user.findMany({
      where: {
        id: { in: userIdsToQuery },
        isActive: true,
        ...(params.workFormat && { workFormat: params.workFormat as never }),
      },
      select: { id: true, realName: true, workFormat: true },
      orderBy: { realName: 'asc' },
    });

    const results: EmployeeWorkloadResult[] = [];

    for (const user of users) {
      const userProjectMap = hoursMap.get(user.id) ?? new Map<string, number>();
      const isPartTime = user.workFormat === 'PART_TIME';
      const totalMonthWorkingHours = isPartTime ? partTimeMonthHours : fullTimeMonthHours;

      const projects: EmployeeWorkloadResult['projects'] = [];
      for (const [projectId, hours] of userProjectMap) {
        const proj = projectsMap.get(projectId);
        if (!proj) continue;
        if (params.domain && !proj.domain?.toLowerCase().includes(params.domain.toLowerCase())) {
          continue;
        }
        projects.push({
          name: proj.name,
          domain: proj.domain,
          pm: proj.projectManager?.realName ?? null,
          hoursThisMonth: hours,
        });
      }

      if (params.domain && projects.length === 0) continue;

      const billableHours = [...userProjectMap.entries()].reduce((sum, [pid, h]) => {
        const proj = projectsMap.get(pid);
        if (!proj?.isBillable) return sum;
        return sum + h;
      }, 0);

      const nonBillableHours = [...userProjectMap.entries()].reduce((sum, [pid, h]) => {
        const proj = projectsMap.get(pid);
        if (proj?.isBillable) return sum;
        return sum + h;
      }, 0);

      const totalHours = billableHours + nonBillableHours;
      const ptoHours = ptoByUser.get(user.id) ?? 0;

      const metrics = calcWorkloadMetrics(
        totalHours,
        ptoHours,
        billableHours,
        nonBillableHours,
        totalMonthWorkingHours
      );

      results.push({
        name: user.realName ?? 'Unknown',
        workFormat: user.workFormat,
        totalHours,
        totalMonthWorkingHours,
        employedTimePercent: metrics.employedTimePercent,
        freeHours: metrics.freeHours,
        billableHours,
        billablePercent: metrics.billablePercent,
        nonBillableHours,
        nonBillablePercent: metrics.nonBillablePercent,
        ptoHours,
        ptoPercent: metrics.ptoPercent,
        untrackedPercent: metrics.untrackedPercent,
        overtimeHours: metrics.overtimeHours,
        overtimePercent: metrics.overtimePercent,
        projects,
      });
    }

    const sorted = results.sort((a, b) => a.employedTimePercent - b.employedTimePercent);
    return {
      results: sorted.slice(0, MAX_TOOL_RESULTS),
      totalCount: sorted.length,
      limited: sorted.length > MAX_TOOL_RESULTS,
    };
  }

  async getProjectTeam(params: {
    projectName: string;
    year?: number;
    month?: number;
  }): Promise<ProjectTeamResponse> {
    const now = new Date();
    const year = params.year ?? now.getFullYear();
    const month = params.month ?? now.getMonth() + 1;

    const monthStart = startOfMonth(new Date(year, month - 1, 1));
    const monthEnd = endOfMonth(monthStart);

    const project = await this.prisma.project.findFirst({
      where: { name: { contains: params.projectName, mode: 'insensitive' } },
      select: {
        id: true,
        name: true,
        status: true,
        domain: true,
        startDate: true,
        isBillable: true,
        projectManager: { select: { realName: true } },
        users: {
          select: {
            position: true,
            user: {
              select: { id: true, realName: true, workFormat: true },
            },
          },
        },
      },
    });

    if (!project) return { notFound: true, projectName: params.projectName };

    const timeLogs = await this.prisma.timeLog.findMany({
      where: {
        projectId: project.id,
        date: { gte: monthStart, lte: monthEnd },
      },
      select: { userId: true, hours: true },
    });

    const hoursByUser = new Map<string, number>();
    for (const log of timeLogs) {
      hoursByUser.set(log.userId, (hoursByUser.get(log.userId) ?? 0) + Number(log.hours));
    }

    const allMembers = project.users.map(up => ({
      name: up.user.realName ?? 'Unknown',
      position: up.position,
      workFormat: up.user.workFormat,
      perProjectTotalHours: hoursByUser.get(up.user.id) ?? 0,
    }));

    return {
      project: {
        name: project.name,
        status: project.status,
        domain: project.domain,
        startDate: project.startDate ? project.startDate.toISOString().split('T')[0] : null,
        pm: project.projectManager?.realName ?? null,
        isBillable: project.isBillable,
      },
      totalMemberCount: allMembers.length,
      members: allMembers.slice(0, MAX_TOOL_RESULTS),
    };
  }

  async searchProjects(params: {
    pmName?: string;
    domain?: string;
    status?: string;
  }): Promise<PagedResult<ProjectSearchResult>> {
    const now = new Date();
    const monthStart = startOfMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    const monthEnd = endOfMonth(monthStart);

    const totalMonthWorkingHours = calcMonthWorkingHours(
      monthStart,
      monthEnd,
      FULL_TIME_HOURS_PER_DAY
    );

    const projects = await this.prisma.project.findMany({
      where: {
        ...(params.status && { status: params.status as never }),
        ...(params.domain && { domain: { contains: params.domain, mode: 'insensitive' } }),
        ...(params.pmName && {
          projectManager: {
            realName: { contains: params.pmName, mode: 'insensitive' },
          },
        }),
      },
      select: {
        id: true,
        name: true,
        status: true,
        domain: true,
        startDate: true,
        isBillable: true,
        projectManager: { select: { realName: true } },
        users: { select: { userId: true } },
        timeLogs: {
          where: { date: { gte: monthStart, lte: monthEnd } },
          select: { hours: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    const allResults = projects.map(p => {
      const totalLogged = p.timeLogs.reduce((sum, l) => sum + Number(l.hours), 0);
      const teamCapacity = p.users.length * totalMonthWorkingHours;
      const teamWorkloadPercent =
        teamCapacity > 0 ? Math.round((totalLogged / teamCapacity) * 100) : 0;

      return {
        name: p.name,
        status: p.status,
        domain: p.domain,
        startDate: p.startDate ? p.startDate.toISOString().split('T')[0] : null,
        pm: p.projectManager?.realName ?? null,
        isBillable: p.isBillable,
        memberCount: p.users.length,
        totalLoggedHoursThisMonth: totalLogged,
        teamWorkloadPercent,
      };
    });

    return {
      results: allResults.slice(0, MAX_TOOL_RESULTS),
      totalCount: allResults.length,
      limited: allResults.length > MAX_TOOL_RESULTS,
    };
  }

  private isValidScoringResponse(parsed: unknown): parsed is ScoringResponse {
    if (typeof parsed !== 'object' || parsed === null) return false;
    const obj = parsed as Record<string, unknown>;
    if (typeof obj.query !== 'string') return false;
    if (!Array.isArray(obj.candidates)) return false;
    if (typeof obj.weightModel !== 'object' || obj.weightModel === null) return false;

    const REQUIRED_CRITERIA = [
      'skillsMatch',
      'availability',
      'domainExperience',
      'riskLevel',
    ] as const;

    for (const candidate of obj.candidates as unknown[]) {
      if (typeof candidate !== 'object' || candidate === null) return false;
      const c = candidate as Record<string, unknown>;
      if (typeof c.rank !== 'number') return false;
      if (typeof c.name !== 'string') return false;
      if (typeof c.totalScore !== 'number') return false;
      if (typeof c.criteria !== 'object' || c.criteria === null) return false;
      const criteria = c.criteria as Record<string, unknown>;
      for (const key of REQUIRED_CRITERIA) {
        const criterion = criteria[key] as Record<string, unknown> | undefined;
        if (
          !criterion ||
          typeof criterion.score !== 'number' ||
          typeof criterion.explanation !== 'string'
        ) {
          return false;
        }
      }
    }

    return true;
  }

  async scoreCandidates(params: {
    query: string;
    requiredSkills?: string[];
    technologyType?: string;
    workFormat?: string;
    domain?: string;
    topN?: number;
    availabilityFocus?: boolean;
    year?: number;
    month?: number;
  }): Promise<ScoringResponse> {
    const candidatesResult = await this.searchEmployees({
      technologyType: params.technologyType,
      workFormat: params.workFormat,
      year: params.year,
      month: params.month,
      allSkills: true,
    });

    const weights = {
      skillsMatch: SCORING_WEIGHTS.skillsMatch as number,
      availability: SCORING_WEIGHTS.availability as number,
      domainExperience: SCORING_WEIGHTS.domainExperience as number,
      riskLevel: SCORING_WEIGHTS.riskLevel as number,
    };
    if (params.availabilityFocus) {
      weights.availability = 0.5;
      weights.skillsMatch = 0.35;
      weights.domainExperience = 0;
      weights.riskLevel = 0.15;
    }

    const scoringInput = {
      query: params.query,
      requiredSkills: params.requiredSkills ?? [],
      domain: params.domain ?? null,
      workFormatFilter: params.workFormat ?? null,
      weightModel: weights,
      candidates: candidatesResult.results,
    };

    const userContent = JSON.stringify(scoringInput, null, 2);

    try {
      const completion = await this.openai.chat.completions.create({
        model: OPENAI_MODEL,
        messages: [
          { role: 'system', content: SCORING_SYSTEM_PROMPT },
          { role: 'user', content: userContent },
        ],
        response_format: { type: 'json_object' },
        temperature: 0,
        max_tokens: 8000,
      });

      const raw = completion.choices[0].message.content ?? '{}';
      const parsed = JSON.parse(raw) as ScoringResponse;

      if (!this.isValidScoringResponse(parsed)) {
        this.logger.error('LLM returned a scoring response that failed schema validation', raw);
        return {
          query: params.query,
          weightModel: weights,
          candidates: [],
          noResultMessage:
            'Scoring failed: the AI returned an unexpected response format. Please try again.',
        };
      }

      if (params.topN && parsed.candidates?.length > params.topN) {
        parsed.candidates = parsed.candidates.slice(0, params.topN);
      }

      return parsed;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`scoreCandidates LLM call failed: ${message}`, err);
      return {
        query: params.query,
        weightModel: weights,
        candidates: [],
        noResultMessage: `Scoring failed due to a service error: ${message}`,
      };
    }
  }
}
