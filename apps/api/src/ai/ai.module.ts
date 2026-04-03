import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

import { AiToolsService } from './ai-tools.service';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { OPENAI_CLIENT } from './ai.tokens';

@Module({
  imports: [ConfigModule],
  controllers: [AiController],
  providers: [
    {
      provide: OPENAI_CLIENT,
      useFactory: (config: ConfigService): OpenAI => {
        const apiKey = config.get<string>('OPENAI_API_KEY');
        if (!apiKey) {
          throw new Error('OPENAI_API_KEY environment variable is not set');
        }
        return new OpenAI({ apiKey });
      },
      inject: [ConfigService],
    },
    AiToolsService,
    AiService,
  ],
})
export class AiModule {}
