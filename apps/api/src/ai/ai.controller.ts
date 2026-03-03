import { Body, Controller, Logger, Post, UseGuards } from '@nestjs/common';
import { UserRole } from '@time-tracking-app/database';

import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AiService } from './ai.service';
import { AiChatRequestDto } from './dto/chat-message.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.MANAGER, UserRole.ADMIN)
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
