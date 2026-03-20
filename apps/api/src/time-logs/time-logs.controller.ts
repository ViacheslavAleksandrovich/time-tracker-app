import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@time-tracking-app/database';
import type { Request } from 'express';

import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { BulkSaveTimeLogsDto } from './dto/bulk-save-time-logs.dto';
import { CreateTimeLogDto } from './dto/create-time-log.dto';
import { GetTeamReportQueryDto } from './dto/get-team-report-query.dto';
import { GetTimeLogsQueryDto } from './dto/get-time-logs-query.dto';
import { UpdateTimeLogDto } from './dto/update-time-log.dto';
import { TimeLogsService } from './time-logs.service';

@Controller('time-logs')
@UseGuards(JwtAuthGuard)
export class TimeLogsController {
  private readonly logger = new Logger(TimeLogsController.name);

  constructor(private readonly timeLogsService: TimeLogsService) {}

  @Post()
  async create(@Req() req: Request, @Body() dto: CreateTimeLogDto) {
    const userId = req.user!.id;
    this.logger.log(`[POST /time-logs] User ${userId} creating log`);

    const timeLog = await this.timeLogsService.create(userId, dto);

    return { success: true, data: timeLog };
  }

  @Get('my')
  async getMyLogs(@Req() req: Request, @Query() query: GetTimeLogsQueryDto) {
    const userId = req.user!.id;
    this.logger.log(`[GET /time-logs/my] User ${userId} fetching own logs`);

    const logs = await this.timeLogsService.findMine(userId, query);

    return { success: true, data: logs };
  }

  @Get('my/daily-summary')
  async getMyDailySummary(@Req() req: Request, @Query('date') date: string) {
    const userId = req.user!.id;
    this.logger.log(`[GET /time-logs/my/daily-summary] User ${userId}, date: ${date}`);

    const summary = await this.timeLogsService.getDailySummary(userId, date);

    return { success: true, data: summary };
  }

  @Get('manager/report')
  @Roles(UserRole.MANAGER, UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getManagerReport(
    @Query('userId') userId: string,
    @Query('from') from?: string,
    @Query('to') to?: string
  ) {
    this.logger.log(`[GET /time-logs/manager/report] for user ${userId}`);

    const report = await this.timeLogsService.getManagerReport(userId, from, to);

    return { success: true, data: report };
  }

  @Get('manager/team-report')
  @Roles(UserRole.MANAGER, UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async getTeamReport(@Query() query: GetTeamReportQueryDto) {
    this.logger.log(`[GET /time-logs/manager/team-report] year=${query.year} month=${query.month}`);

    const report = await this.timeLogsService.getTeamReport(query);

    return { success: true, data: report };
  }

  @Get()
  @Roles(UserRole.MANAGER, UserRole.ADMIN)
  @UseGuards(RolesGuard)
  async findAll(@Req() req: Request, @Query() query: GetTimeLogsQueryDto) {
    this.logger.log(`[GET /time-logs] Manager ${req.user!.id} fetching logs`);

    const logs = await this.timeLogsService.findAll(query);

    return { success: true, data: logs };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: Request) {
    const userId = req.user!.id;
    this.logger.log(`[GET /time-logs/${id}] User ${userId}`);

    const timeLog = await this.timeLogsService.findOne(id, userId);

    return { success: true, data: timeLog };
  }

  @Put('bulk')
  async bulkSave(@Req() req: Request, @Body() dto: BulkSaveTimeLogsDto) {
    const userId = req.user!.id;
    this.logger.log(
      `[PUT /time-logs/bulk] User ${userId}: ${dto.create.length} create, ${dto.update.length} update, ${dto.delete.length} delete`
    );

    const result = await this.timeLogsService.bulkSave(userId, dto);

    return { success: true, data: result };
  }

  @Put(':id')
  async update(@Param('id') id: string, @Req() req: Request, @Body() dto: UpdateTimeLogDto) {
    const userId = req.user!.id;
    this.logger.log(`[PUT /time-logs/${id}] User ${userId}`);

    const timeLog = await this.timeLogsService.update(id, userId, dto);

    return { success: true, data: timeLog };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @Req() req: Request) {
    const userId = req.user!.id;
    this.logger.log(`[DELETE /time-logs/${id}] User ${userId}`);

    await this.timeLogsService.remove(id, userId);
  }
}
