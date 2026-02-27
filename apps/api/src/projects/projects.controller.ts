import { Controller, Get, Logger, Param, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ProjectsService } from './projects.service';

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  private readonly logger = new Logger(ProjectsController.name);

  constructor(private readonly projectsService: ProjectsService) {}

  @Get('my')
  async getMyProjects(@Req() req: Request) {
    const userId = req.user!.id;
    this.logger.log(`[GET /projects/my] Fetching projects for user: ${userId}`);

    const projects = await this.projectsService.getProjectsByUserId(userId);

    return {
      success: true,
      data: projects,
    };
  }

  @Get(':id')
  async getProjectById(@Param('id') id: string, @Req() req: Request) {
    const userId = req.user!.id;
    this.logger.log(`[GET /projects/${id}] Fetching project details for user: ${userId}`);

    const project = await this.projectsService.getProjectById(id, userId);

    return {
      success: true,
      data: project,
    };
  }
}
