import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@time-tracking-app/database';

const PROJECT_NOT_FOUND = 'Project not found';
const PROJECT_ACCESS_DENIED = 'You do not have access to this project';

const PROJECT_MEMBERS_SELECT = {
  id: true,
  userId: true,
  position: true,
  user: {
    select: {
      id: true,
      realName: true,
      avatarUrl: true,
    },
  },
} as const;

const PROJECT_MANAGER_SELECT = {
  id: true,
  realName: true,
  avatarUrl: true,
} as const;

const TECHNOLOGIES_SELECT = {
  id: true,
  name: true,
  type: true,
  image: true,
} as const;

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getProjectsByUserId(userId: string) {
    const userProjects = await this.prisma.project.findMany({
      where: {
        users: {
          some: {
            userId,
          },
        },
      },
      select: {
        id: true,
        name: true,
        emoji: true,
        status: true,
        avatarUrl: true,
        users: {
          select: PROJECT_MEMBERS_SELECT,
        },
        projectManager: {
          select: PROJECT_MANAGER_SELECT,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return userProjects.map(project => ({
      id: project.id,
      name: project.name,
      emoji: project.emoji,
      status: project.status,
      avatarUrl: project.avatarUrl,
      totalHours: 0,
      members: project.users.map(up => ({
        id: up.user.id,
        realName: up.user.realName,
        avatarUrl: up.user.avatarUrl,
        position: up.position,
      })),
    }));
  }

  async getProjectById(id: string, userId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        emoji: true,
        status: true,
        domain: true,
        description: true,
        avatarUrl: true,
        startDate: true,
        endDate: true,
        projectManager: {
          select: PROJECT_MANAGER_SELECT,
        },
        users: {
          select: PROJECT_MEMBERS_SELECT,
        },
        technologies: {
          select: TECHNOLOGIES_SELECT,
        },
      },
    });

    if (!project) {
      throw new NotFoundException(PROJECT_NOT_FOUND);
    }

    const isMember = project.users.some(up => up.user.id === userId);
    if (!isMember) {
      throw new ForbiddenException(PROJECT_ACCESS_DENIED);
    }

    return {
      id: project.id,
      name: project.name,
      emoji: project.emoji,
      status: project.status,
      domain: project.domain,
      description: project.description,
      avatarUrl: project.avatarUrl,
      startDate: project.startDate,
      endDate: project.endDate,
      totalHours: 0,
      projectManager: project.projectManager,
      members: project.users.map(up => ({
        id: up.user.id,
        realName: up.user.realName,
        avatarUrl: up.user.avatarUrl,
        position: up.position,
      })),
      technologies: project.technologies,
    };
  }
}
