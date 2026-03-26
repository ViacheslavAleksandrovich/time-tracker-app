import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AiToolsService } from './ai-tools.service';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

@Module({
  imports: [ConfigModule],
  controllers: [AiController],
  providers: [AiToolsService, AiService],
})
export class AiModule {}
