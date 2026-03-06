import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@time-tracking-app/database';
import OpenAI from 'openai';

import {
  CONTEXT_CACHE_TTL_MS,
  OPENAI_MODEL,
  OPENAI_RATE_LIMIT_STATUS,
  SYSTEM_PROMPT_HEADER,
} from './constants/ai.constants';
import type { ChatMessageDto } from './dto/chat-message.dto';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly openai: OpenAI;

  private cachedSystemPrompt: string | null = null;
  private cacheExpiresAt = 0;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {
    const apiKey = this.config.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is not set');
    }
    this.openai = new OpenAI({ apiKey });
  }

  async chat(messages: ChatMessageDto[]): Promise<string> {
    const systemPrompt = await this.getSystemPrompt();

    const openaiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    ];

    try {
      const completion = await this.openai.chat.completions.create({
        model: OPENAI_MODEL,
        messages: openaiMessages,
      });

      const reply = completion.choices[0]?.message?.content ?? '';

      this.logger.log(
        `AI response generated for message: "${messages[messages.length - 1].content.slice(0, 60)}..."`
      );

      return reply;
    } catch (err: unknown) {
      const status = (err as { status?: number }).status;

      if (status === OPENAI_RATE_LIMIT_STATUS) {
        this.logger.warn('OpenAI API rate limit exceeded');
        throw new HttpException(
          'AI service is temporarily unavailable due to rate limiting. Please try again in a moment.',
          HttpStatus.TOO_MANY_REQUESTS
        );
      }

      this.logger.error('OpenAI API error', err);
      throw new HttpException(
        'AI service is currently unavailable. Please try again later.',
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }

  private async getSystemPrompt(): Promise<string> {
    const currentDate = new Date().toISOString().split('T')[0];

    if (this.cachedSystemPrompt && Date.now() < this.cacheExpiresAt) {
      return this.cachedSystemPrompt.replace('__CURRENT_DATE__', currentDate);
    }

    const context = await this.buildSystemContext();
    this.cachedSystemPrompt = SYSTEM_PROMPT_HEADER + `Current date: __CURRENT_DATE__\n\n` + context;
    this.cacheExpiresAt = Date.now() + CONTEXT_CACHE_TTL_MS;

    this.logger.log('System prompt context refreshed from DB');

    return this.cachedSystemPrompt.replace('__CURRENT_DATE__', currentDate);
  }

  private async buildSystemContext(): Promise<string> {
    const users = await this.prisma.user.findMany({
      where: { isActive: true },
      select: {
        realName: true,
        role: true,
        status: true,
        workFormat: true,
        technologies: {
          select: {
            rating: true,
            technology: {
              select: { name: true, type: true },
            },
          },
        },
        projects: {
          select: {
            status: true,
            position: true,
            project: {
              select: {
                name: true,
                status: true,
                domain: true,
              },
            },
          },
        },
      },
    });

    const lines: string[] = ['=== EMPLOYEE DATABASE ===\n'];

    for (const user of users) {
      const activeProjects = user.projects.filter(
        up => up.status === 'ACTIVE' && up.project.status === 'IN_PROGRESS'
      );

      const skills = user.technologies
        .map(ut => `${ut.technology.name} (${ut.technology.type}, rating: ${ut.rating}/10)`)
        .join(', ');

      const projectList =
        activeProjects.length > 0
          ? activeProjects.map(up => `${up.project.name} [${up.position}]`).join(', ')
          : 'No active projects (AVAILABLE)';

      lines.push(`Employee: ${user.realName ?? 'Unknown'}`);
      lines.push(`  Role: ${user.role}`);
      lines.push(`  Status: ${user.status}`);
      lines.push(`  Work Format: ${user.workFormat}`);
      lines.push(`  Skills: ${skills || 'None listed'}`);
      lines.push(`  Active Projects: ${projectList}`);
      lines.push('');
    }

    lines.push('=== END OF DATABASE ===');

    return lines.join('\n');
  }
}
