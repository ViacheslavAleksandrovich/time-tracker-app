import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '@time-tracking-app/database';

import { getRequiredSecret } from '../auth/constants/auth.constants';
import {
  CRON_SCHEDULE,
  FRONTEND_URL_KEY,
  MS_PER_SECOND,
  REMINDER_MESSAGE,
  TIME_TRACKER_PATH,
} from './constants/reminders.constants';

@Injectable()
export class RemindersService {
  private readonly logger = new Logger(RemindersService.name);
  private isRunning = false;
  private readonly reminderHintUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService
  ) {
    const frontendUrl = getRequiredSecret(this.configService, FRONTEND_URL_KEY);
    this.reminderHintUrl = `${frontendUrl}${TIME_TRACKER_PATH}`;
  }

  @Cron(CRON_SCHEDULE, { name: 'weekly-time-tracking-reminder' })
  async sendWeeklyReminders(): Promise<void> {
    if (this.isRunning) {
      this.logger.warn('Weekly reminder job is already running. Skipping concurrent execution.');
      return;
    }

    this.isRunning = true;
    const startTime = Date.now();

    try {
      const activeUsers = await this.prisma.user.findMany({
        where: { isActive: true },
        select: { id: true, email: true, realName: true, username: true },
      });

      if (activeUsers.length === 0) {
        const duration = ((Date.now() - startTime) / MS_PER_SECOND).toFixed(1);
        this.logger.log(
          `Weekly reminder job completed. No active users found. Duration: ${duration}s`
        );
        return;
      }

      let successCount = 0;

      for (const user of activeUsers) {
        try {
          await this.sendReminderToUser(user);
          successCount++;
        } catch (error) {
          const reason = error instanceof Error ? error.message : String(error);
          this.logger.error(`Failed to send reminder to user_id=${user.id}. Reason: ${reason}`);
        }
      }

      const duration = ((Date.now() - startTime) / MS_PER_SECOND).toFixed(1);
      this.logger.log(`Weekly reminder sent to ${successCount} users. Duration: ${duration}s`);
    } finally {
      this.isRunning = false;
    }
  }

  private async sendReminderToUser(user: {
    id: string;
    email: string | null;
    realName: string | null;
    username: string | null;
  }): Promise<void> {
    const displayName = user.realName ?? user.username ?? user.email ?? user.id;
    this.logger.log(
      `Reminder to ${displayName} (${user.email ?? 'no email'}): "${REMINDER_MESSAGE}" — ${this.reminderHintUrl}`
    );
  }
}
