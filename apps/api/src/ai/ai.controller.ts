import { Body, Controller, Logger, Post, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AiService } from './ai.service';
import { AiChatRequestDto } from './dto/chat-message.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  private readonly logger = new Logger(AiController.name);

  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  async chat(@Body() body: AiChatRequestDto) {
    this.logger.log(`[POST /ai/chat] messages count: ${body.messages.length}`);

    const reply = await this.aiService.chat(body.messages);

    return {
      success: true,
      data: { reply },
    };
  }
}
