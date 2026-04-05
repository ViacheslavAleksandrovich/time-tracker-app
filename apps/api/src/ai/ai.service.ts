import { HttpException, HttpStatus, Inject, Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';

import { AiToolsService } from './ai-tools.service';
import { OPENAI_CLIENT } from './ai.tokens';
import {
  AI_TOOLS,
  AVAILABILITY_NEARLY_FULL_THRESHOLD,
  AVAILABILITY_OVERLOADED_THRESHOLD,
  HALLUCINATION_PHRASE_BLOCKLIST,
  MAX_TOOL_CALL_ITERATIONS,
  MAX_VALIDATION_TOKENS,
  OPENAI_MODEL,
  OPENAI_RATE_LIMIT_STATUS,
  STATIC_SYSTEM_PROMPT,
  TOOL_NAME_MAP,
  VALIDATOR_SYSTEM_PROMPT,
  isToolName,
} from './constants/ai.constants';
import type { ChatMessageDto } from './dto/chat-message.dto';
import type { EmployeeSearchResult, EmployeeWorkloadResult, PagedResult } from './types/ai.types';
import { TOOL_NAME_TYPE } from './types/ai.types';

interface ProgrammaticIssue {
  check: string;
  description: string;
}

interface ValidatorResult {
  valid: boolean;
  issues: { check: string; description: string }[];
  correctedResponse: string | null;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly aiToolsService: AiToolsService,
    @Inject(OPENAI_CLIENT) private readonly openai: OpenAI
  ) {}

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
      const { reply, toolResults } = await this.runToolLoop(openaiMessages);

      if (toolResults.length > 0) {
        const validated = await this.validateResponse(reply, toolResults);
        if (!validated.valid && validated.correctedResponse?.trim()) {
          this.logger.warn(
            `Validator found ${validated.issues.length} issue(s). Returning corrected response.`,
            validated.issues
          );
          return validated.correctedResponse;
        }
      }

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

  private async runToolLoop(
    messages: OpenAI.Chat.ChatCompletionMessageParam[]
  ): Promise<{ reply: string; toolResults: unknown[] }> {
    const collectedToolResults: unknown[] = [];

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

        const toolCalls = assistantMessage.tool_calls.filter(tc => tc.type === 'function');

        const toolResultMessages = await Promise.all(
          toolCalls.map(async toolCall => {
            const fnName = toolCall.function.name;
            const fnArgs = toolCall.function.arguments;

            if (!isToolName(fnName)) {
              this.logger.warn(`Received unknown tool name from model: "${fnName}"`);
              return {
                role: 'tool' as const,
                tool_call_id: toolCall.id,
                content: JSON.stringify({ error: `Unknown tool: ${fnName}` }),
              };
            }

            const toolResult = await this.executeToolCall(fnName, fnArgs);
            this.logger.log(`Tool "${fnName}" executed, args: ${fnArgs.slice(0, 120)}`);
            collectedToolResults.push(toolResult);

            return {
              role: 'tool' as const,
              tool_call_id: toolCall.id,
              content: JSON.stringify(toolResult),
            };
          })
        );

        if (toolResultMessages.length === 0) {
          return { reply: assistantMessage.content ?? '', toolResults: collectedToolResults };
        }

        messages = [...messages, ...toolResultMessages];
        continue;
      }

      const reply = assistantMessage.content ?? '';
      this.logger.log(`AI response generated after ${iteration + 1} iteration(s)`);
      return { reply, toolResults: collectedToolResults };
    }

    return {
      reply:
        'I was unable to complete the request within the allowed number of steps. Please try again.',
      toolResults: collectedToolResults,
    };
  }

  private async validateResponse(
    aiResponse: string,
    toolResults: unknown[]
  ): Promise<ValidatorResult> {
    if (!aiResponse.trim() || toolResults.length === 0) {
      return { valid: true, issues: [], correctedResponse: null };
    }

    const programmaticIssues = this.runProgrammaticChecks(aiResponse, toolResults);

    if (programmaticIssues.length === 0) {
      this.logger.log('Programmatic checks passed — skipping LLM validator.');
      return { valid: true, issues: [], correctedResponse: null };
    }

    this.logger.warn(
      `Programmatic checks found ${programmaticIssues.length} issue(s) — running LLM validator.`,
      programmaticIssues
    );

    const programmaticContext = `\nPROGRAMMATIC_ISSUES_FOUND:\n${JSON.stringify(programmaticIssues, null, 2)}\n`;
    const validationPrompt =
      `TOOL_RESULTS:\n${JSON.stringify(toolResults, null, 2)}\n` +
      programmaticContext +
      `\nAI_RESPONSE:\n${aiResponse}`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: OPENAI_MODEL,
        messages: [
          { role: 'system', content: VALIDATOR_SYSTEM_PROMPT },
          { role: 'user', content: validationPrompt },
        ],
        response_format: { type: 'json_object' },
        max_tokens: MAX_VALIDATION_TOKENS,
        temperature: 0,
      });

      const raw = completion.choices[0].message.content ?? '';
      const parsed = JSON.parse(raw) as ValidatorResult;
      return parsed;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      this.logger.warn(`Validator call failed — skipping validation: ${message}`);
      return { valid: true, issues: [], correctedResponse: null };
    }
  }

  private runProgrammaticChecks(aiResponse: string, toolResults: unknown[]): ProgrammaticIssue[] {
    const issues: ProgrammaticIssue[] = [];

    const employeeResults = this.extractEmployeeResults(toolResults);
    if (employeeResults.length === 0) {
      return issues;
    }

    const knownNames = new Set(employeeResults.map(e => e.name));

    const firstNameCounts = new Map<string, number>();
    for (const e of employeeResults) {
      const first = e.name.split(' ')[0];
      if (first) firstNameCounts.set(first, (firstNameCounts.get(first) ?? 0) + 1);
    }
    const ambiguousFirstNames = new Set(
      [...firstNameCounts.entries()].filter(([, count]) => count > 1).map(([name]) => name)
    );

    this.checkMentionedNamesExist(aiResponse, knownNames, issues);
    this.checkEmployedTimePercents(aiResponse, employeeResults, ambiguousFirstNames, issues);
    this.checkAvailabilityIcons(aiResponse, employeeResults, ambiguousFirstNames, issues);

    return issues;
  }

  private extractEmployeeResults(
    toolResults: unknown[]
  ): (EmployeeSearchResult | EmployeeWorkloadResult)[] {
    const employees: (EmployeeSearchResult | EmployeeWorkloadResult)[] = [];

    for (const result of toolResults) {
      const paged = result as PagedResult<EmployeeSearchResult | EmployeeWorkloadResult>;
      if (Array.isArray(paged?.results)) {
        for (const item of paged.results) {
          if (
            typeof item === 'object' &&
            item !== null &&
            'name' in item &&
            'employedTimePercent' in item
          ) {
            employees.push(item as EmployeeSearchResult | EmployeeWorkloadResult);
          }
        }
      }
    }

    return employees;
  }

  private checkMentionedNamesExist(
    aiResponse: string,
    knownNames: Set<string>,
    issues: ProgrammaticIssue[]
  ): void {
    const hallucinated: string[] = [];
    const wordPattern = /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\b/g;
    const candidateNames = [...new Set(aiResponse.match(wordPattern) ?? [])];

    const knownFirstNames = new Set(
      [...knownNames].map(name => name.split(' ')[0]).filter(Boolean)
    );

    for (const candidate of candidateNames) {
      if (HALLUCINATION_PHRASE_BLOCKLIST.has(candidate)) continue;

      const isKnown =
        knownNames.has(candidate) ||
        [...knownNames].some(known => known.includes(candidate) || candidate.includes(known)) ||
        knownFirstNames.has(candidate.split(' ')[0]);

      if (!isKnown && candidate.split(' ').length >= 2) {
        hallucinated.push(candidate);
      }
    }

    if (hallucinated.length > 0) {
      issues.push({
        check: 'CHECK 1 — Employee names',
        description: `Response mentions names not found in tool results: ${hallucinated.slice(0, 5).join(', ')}. Known names: ${[...knownNames].join(', ')}`,
      });
    }
  }

  private checkEmployedTimePercents(
    aiResponse: string,
    employees: (EmployeeSearchResult | EmployeeWorkloadResult)[],
    ambiguousFirstNames: Set<string>,
    issues: ProgrammaticIssue[]
  ): void {
    for (const employee of employees) {
      const firstName = employee.name.split(' ')[0];
      const mentionedByFullName = aiResponse.includes(employee.name);
      const firstNameIsUnique = firstName ? !ambiguousFirstNames.has(firstName) : false;
      const mentionedByFirstName =
        firstNameIsUnique && firstName ? aiResponse.includes(firstName) : false;

      if (!mentionedByFullName && !mentionedByFirstName) {
        continue;
      }

      const expectedPct = Math.round(employee.employedTimePercent);

      let nameIndex = aiResponse.indexOf(employee.name);
      if (nameIndex === -1 && firstNameIsUnique && firstName) {
        nameIndex = aiResponse.indexOf(firstName);
      }
      if (nameIndex === -1) continue;

      const surroundingText = aiResponse.slice(nameIndex, nameIndex + 300);
      const percentMatches = surroundingText.match(/(\d+)%/g) ?? [];
      const mentionedPercents = percentMatches.map(p => parseInt(p, 10));

      if (
        mentionedPercents.length > 0 &&
        !mentionedPercents.some(p => Math.abs(p - expectedPct) <= 1)
      ) {
        issues.push({
          check: 'CHECK 2 — Employed time percent',
          description: `For "${employee.name}": tool result shows employedTimePercent=${expectedPct}%, but response near their name shows: ${mentionedPercents.join(', ')}%`,
        });
      }
    }
  }

  private checkAvailabilityIcons(
    aiResponse: string,
    employees: (EmployeeSearchResult | EmployeeWorkloadResult)[],
    ambiguousFirstNames: Set<string>,
    issues: ProgrammaticIssue[]
  ): void {
    for (const employee of employees) {
      const firstName = employee.name.split(' ')[0];
      const firstNameIsUnique = firstName ? !ambiguousFirstNames.has(firstName) : false;

      let nameIndex = aiResponse.indexOf(employee.name);
      if (nameIndex === -1 && firstNameIsUnique && firstName) {
        nameIndex = aiResponse.indexOf(firstName);
      }
      if (nameIndex === -1) continue;

      const surroundingText = aiResponse.slice(nameIndex, nameIndex + 200);

      const hasAvailable = surroundingText.includes('✅');
      const hasNearlyFull = surroundingText.includes('⚠️');
      const hasOverloaded = surroundingText.includes('🔴');

      if (!hasAvailable && !hasNearlyFull && !hasOverloaded) continue;

      const pct = employee.employedTimePercent;
      const expectedAvailable = pct < AVAILABILITY_NEARLY_FULL_THRESHOLD;
      const expectedNearlyFull =
        pct >= AVAILABILITY_NEARLY_FULL_THRESHOLD && pct < AVAILABILITY_OVERLOADED_THRESHOLD;
      const expectedOverloaded = pct >= AVAILABILITY_OVERLOADED_THRESHOLD;

      const iconCorrect =
        (expectedAvailable && hasAvailable && !hasNearlyFull && !hasOverloaded) ||
        (expectedNearlyFull && hasNearlyFull && !hasAvailable && !hasOverloaded) ||
        (expectedOverloaded && hasOverloaded && !hasAvailable && !hasNearlyFull);

      if (!iconCorrect) {
        const expectedIcon = expectedAvailable ? '✅' : expectedNearlyFull ? '⚠️' : '🔴';
        const usedIcon = hasAvailable ? '✅' : hasNearlyFull ? '⚠️' : '🔴';
        issues.push({
          check: 'CHECK 4 — Availability icon',
          description: `For "${employee.name}" (employedTimePercent=${Math.round(pct)}%): expected icon ${expectedIcon} but found ${usedIcon} in response`,
        });
      }
    }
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

        case TOOL_NAME_MAP.score_candidates:
          return await this.aiToolsService.scoreCandidates({
            query: args.query as string,
            requiredSkills: args.requiredSkills as string[] | undefined,
            technologyType: args.technologyType as string | undefined,
            workFormat: args.workFormat as string | undefined,
            domain: args.domain as string | undefined,
            topN: args.topN as number | undefined,
            availabilityFocus: args.availabilityFocus as boolean | undefined,
            year: args.year as number | undefined,
            month: args.month as number | undefined,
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
