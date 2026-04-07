import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@time-tracking-app/database';

import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AdminService } from './admin.service';
import { GetUsersQueryDto } from './dto/get-users-query.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('admin/users')
@Roles(UserRole.ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  private readonly logger = new Logger(AdminController.name);

  constructor(private readonly adminService: AdminService) {}

  @Get()
  async getUsers(@Query() query: GetUsersQueryDto) {
    this.logger.log('[GET /admin/users] Fetching users list');
    const result = await this.adminService.getUsers(query);
    return { success: true, ...result };
  }

  @Get(':id')
  async getUserById(@Param('id') id: string) {
    this.logger.log(`[GET /admin/users/${id}] Fetching user details`);
    const user = await this.adminService.getUserById(id);
    return { success: true, data: user };
  }

  @Patch(':id')
  async updateUser(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    this.logger.log(`[PATCH /admin/users/${id}] Updating user`);
    const user = await this.adminService.updateUser(id, dto);
    return { success: true, data: user };
  }

  @Post(':id/force-logout')
  @HttpCode(HttpStatus.OK)
  async forceLogout(@Param('id') id: string) {
    this.logger.log(`[POST /admin/users/${id}/force-logout] Force logging out user`);
    const result = await this.adminService.forceLogout(id);
    return { success: true, ...result };
  }
}
