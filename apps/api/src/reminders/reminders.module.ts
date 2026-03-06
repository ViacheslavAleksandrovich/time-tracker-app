import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { RemindersService } from './reminders.service';

@Module({
  imports: [ConfigModule],
  providers: [RemindersService],
})
export class RemindersModule {}
