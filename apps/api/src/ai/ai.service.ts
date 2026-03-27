import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

import { AiToolsService } from './ai-tools.service';
import {
  AI_TOOLS,
  MAX_TOOL_CALL_ITERATIONS,
  OPENAI_MODEL,
  OPENAI_RATE_LIMIT_STATUS,
  STATIC_SYSTEM_PROMPT,
  TOOL_NAME_MAP,
  isToolName,
} from './constants/ai.constants';
import type { ChatMessageDto } from './dto/chat-message.dto';
import { TOOL_NAME_TYPE } from './types/ai.types';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly openai: OpenAI;

  constructor(
    private readonly aiToolsService: AiToolsService,
    private readonly config: ConfigService
  ) {
    const apiKey = this.config.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is not set');
    }
    this.openai = new OpenAI({ apiKey });
  }

  async chat(messages: ChatMessageDto[]): Promise<string> {
    const currentDate = new Date().toISOString().split('T')[0];
    const systemPrompt = STATIC_SYSTEM_PROMPT.replace('__CURRENT_DATE__', currentDate);

    const openaiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
    ];

    try {
      return await this.runToolLoop(openaiMessages);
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

  private async runToolLoop(messages: OpenAI.Chat.ChatCompletionMessageParam[]): Promise<string> {
    for (let iteration = 0; iteration < MAX_TOOL_CALL_ITERATIONS; iteration++) {
      const completion = await this.openai.chat.completions.create({
        model: OPENAI_MODEL,
        messages,
        tools: AI_TOOLS,
        tool_choice: 'auto',
      });

      const choice = completion.choices[0];
      const assistantMessage = choice.message;

      if (choice.finish_reason === 'tool_calls' && assistantMessage.tool_calls?.length) {
        messages = [...messages, assistantMessage];

        const toolResultMessages: OpenAI.Chat.ChatCompletionMessageParam[] = [];

        for (const toolCall of assistantMessage.tool_calls) {
          if (toolCall.type !== 'function') continue;

          const fnName = toolCall.function.name;
          const fnArgs = toolCall.function.arguments;

          if (!isToolName(fnName)) {
            this.logger.warn(`Received unknown tool name from model: "${fnName}"`);
            toolResultMessages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify({ error: `Unknown tool: ${fnName}` }),
            });
            continue;
          }

          const toolResult = await this.executeToolCall(fnName, fnArgs);

          toolResultMessages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(toolResult),
          });

          this.logger.log(`Tool "${fnName}" executed, args: ${fnArgs.slice(0, 120)}`);
        }

        if (toolResultMessages.length === 0) {
          return assistantMessage.content ?? '';
        }

        messages = [...messages, ...toolResultMessages];
        continue;
      }

      const reply = assistantMessage.content ?? '';
      this.logger.log(`AI response generated after ${iteration + 1} iteration(s)`);
      return reply;
    }

    return 'I was unable to complete the request within the allowed number of steps. Please try again.';
  }

  private async executeToolCall(toolName: TOOL_NAME_TYPE, argsJson: string): Promise<unknown> {
    let args: Record<string, unknown>;

    try {
      args = JSON.parse(argsJson) as Record<string, unknown>;
    } catch {
      return { error: 'Invalid tool arguments — could not parse JSON.' };
    }

    try {
      switch (toolName) {
        case TOOL_NAME_MAP.search_employees:
          return await this.aiToolsService.searchEmployees({
            skill: args.skill as string | undefined,
            technologyType: args.technologyType as string | undefined,
            workFormat: args.workFormat as string | undefined,
            year: args.year as number | undefined,
            month: args.month as number | undefined,
          });

        case TOOL_NAME_MAP.get_employee_workload:
          return await this.aiToolsService.getEmployeeWorkload({
            year: args.year as number | undefined,
            month: args.month as number | undefined,
            nameFilter: args.nameFilter as string | undefined,
            workFormat: args.workFormat as string | undefined,
            domain: args.domain as string | undefined,
          });

        case TOOL_NAME_MAP.get_project_team:
          return await this.aiToolsService.getProjectTeam({
            projectName: args.projectName as string,
            year: args.year as number | undefined,
            month: args.month as number | undefined,
          });

        case TOOL_NAME_MAP.search_projects:
          return await this.aiToolsService.searchProjects({
            pmName: args.pmName as string | undefined,
            domain: args.domain as string | undefined,
            status: args.status as string | undefined,
          });

        default:
          return { error: `Unknown tool: ${toolName}` };
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.error(`Tool "${toolName}" execution failed: ${message}`, err);
      return {
        error: `Failed to retrieve data from the database. The service may be temporarily unavailable. (${message})`,
      };
    }
  }
}
