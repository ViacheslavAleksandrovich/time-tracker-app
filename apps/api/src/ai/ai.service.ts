import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@time-tracking-app/database';
import OpenAI from 'openai';

import type { ChatMessageDto } from './dto/chat-message.dto';

const OPENAI_MODEL = 'gpt-4.1';
const OPENAI_RATE_LIMIT_STATUS = 429;
const CONTEXT_CACHE_TTL_MS = 5 * 60 * 1000;

const SYSTEM_PROMPT_HEADER = `You are an AI assistant for a team management application.
Your job is to help managers find the right employees based on their skills, availability, and project assignments.
You MUST answer ONLY based on the data provided below. Do NOT use general knowledge about people or companies.
Always respond in the same language the user uses.
If no employees match the criteria, say so and suggest alternatives if possible.

## Formatting rules (strictly follow these):
- Use **Markdown** in all responses.
- When listing employees, use a **Markdown table** with columns: Name | Skills | Rating | Projects | Status.
- For skills, list only the most relevant ones — do NOT dump every skill. If a skill has rating 0 or 1, omit it unless it's the only match.
- Ratings: show as a number out of 10 (e.g. "8/10"), not "FRONTEND" category labels.
- Availability: show ✅ Available or 🔴 Busy (project name).
- Use **bold** for employee names and key facts.
- Keep answers concise — avoid repeating the question, avoid filler phrases like "Here are...".
- If the answer is a single employee detail, use a structured card layout instead of a table.

`;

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
