import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@time-tracking-app/database';
import type { Prisma } from '@time-tracking-app/database';

import { ADMIN_ERRORS, USER_TABLE_SELECT } from './constants/admin.constants';
import { GetUsersQueryDto, SortOrder, UserSortField } from './dto/get-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 20;

type UserRow = Omit<
  Awaited<ReturnType<PrismaService['user']['findUniqueOrThrow']>>,
  'refreshToken'
> & { refreshToken: string | null };

function toSafeUser(user: UserRow) {
  const { refreshToken, ...rest } = user;
  return { ...rest, hasRefreshToken: refreshToken !== null };
}

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getUsers(query: GetUsersQueryDto) {
    const {
      search,
      name,
      username,
      discordId,
      email,
      role,
      status,
      workFormat,
      isActive,
      authProvider,
      sortBy = UserSortField.IS_ACTIVE,
      sortOrder = SortOrder.ASC,
      page = DEFAULT_PAGE,
      pageSize = DEFAULT_PAGE_SIZE,
    } = query;

    const where: Prisma.UserWhereInput = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { realName: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (name) where.realName = { contains: name, mode: 'insensitive' };
    if (username) where.username = { contains: username, mode: 'insensitive' };
    if (discordId) where.discordId = { contains: discordId, mode: 'insensitive' };
    if (email) where.email = { contains: email, mode: 'insensitive' };

    if (role !== undefined) where.role = role;
    if (status !== undefined) where.status = status;
    if (workFormat !== undefined) where.workFormat = workFormat;
    if (isActive !== undefined) where.isActive = isActive;
    if (authProvider !== undefined) where.authProvider = authProvider;

    const orderBy = this.buildOrderBy(sortBy, sortOrder);

    const skip = (page - 1) * pageSize;

    const [total, users] = await this.prisma.$transaction([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        select: USER_TABLE_SELECT,
        orderBy,
        skip,
        take: pageSize,
      }),
    ]);

    this.logger.log(
      `[getUsers] Found ${total} users (page ${page}/${Math.ceil(total / pageSize)})`
    );

    return {
      data: users.map(toSafeUser),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async getUserById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: USER_TABLE_SELECT,
    });

    if (!user) {
      throw new NotFoundException(ADMIN_ERRORS.USER_NOT_FOUND);
    }

    return toSafeUser(user);
  }

  async updateUser(id: string, dto: UpdateUserDto) {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(ADMIN_ERRORS.USER_NOT_FOUND);
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.realName !== undefined && { realName: dto.realName }),
        ...(dto.username !== undefined && { username: dto.username }),
        ...(dto.discordId !== undefined && { discordId: dto.discordId }),
        ...(dto.role !== undefined && { role: dto.role }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.workFormat !== undefined && { workFormat: dto.workFormat }),
      },
      select: USER_TABLE_SELECT,
    });

    this.logger.log(`[updateUser] Updated user ${id}`);
    return toSafeUser(updated);
  }

  async forceLogout(id: string) {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(ADMIN_ERRORS.USER_NOT_FOUND);
    }

    await this.prisma.user.update({
      where: { id },
      data: { refreshToken: null },
    });

    this.logger.log(`[forceLogout] Cleared refresh token for user ${id}`);
    return { message: 'User has been logged out' };
  }

  private buildOrderBy(
    sortBy: UserSortField,
    sortOrder: SortOrder
  ): Prisma.UserOrderByWithRelationInput | Prisma.UserOrderByWithRelationInput[] {
    const order = sortOrder === SortOrder.ASC ? 'asc' : 'desc';

    switch (sortBy) {
      case UserSortField.IS_ACTIVE:
        return [{ isActive: order }, { createdAt: 'desc' }];
      case UserSortField.REAL_NAME:
        return { realName: order };
      case UserSortField.EMAIL:
        return { email: order };
      case UserSortField.ROLE:
        return { role: order };
      case UserSortField.STATUS:
        return { status: order };
      case UserSortField.WORK_FORMAT:
        return { workFormat: order };
      case UserSortField.CREATED_AT:
        return { createdAt: order };
      default:
        return [{ isActive: 'asc' }, { createdAt: 'desc' }];
    }
  }
}
