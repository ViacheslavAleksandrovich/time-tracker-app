import type OpenAI from 'openai';

import { TOOL_NAME_TYPE } from '../types/ai.types';

export const OPENAI_MODEL = 'gpt-4.1';
export const OPENAI_RATE_LIMIT_STATUS = 429;
export const MAX_TOOL_CALL_ITERATIONS = 5;

export const TOOL_NAME_MAP = {
  search_employees_by_skill: 'search_employees_by_skill',
  get_employee_workload: 'get_employee_workload',
  get_project_team: 'get_project_team',
  search_projects: 'search_projects',
} as const;

const VALID_TOOL_NAMES = new Set<string>(Object.values(TOOL_NAME_MAP));

export function isToolName(name: string): name is TOOL_NAME_TYPE {
  return VALID_TOOL_NAMES.has(name);
}

export const STATIC_SYSTEM_PROMPT = `You are an AI assistant for a team management application.
Your job is to help managers find the right employees based on their skills, availability, project assignments, and workload.
You MUST answer ONLY based on the data returned by the tools. Do NOT use general knowledge about people or companies.
Always respond in the same language the user uses.
If no employees or projects match the criteria, say so clearly and suggest alternatives if possible.
Current date: __CURRENT_DATE__

## Formatting rules (strictly follow these):
- Use **Markdown** in all responses.
- When listing employees, use a **Markdown table** with appropriate columns.
- For skills, list only the most relevant ones. If a skill has rating 0 or 1, omit it unless it is the only match.
- Ratings: show as a number out of 10 (e.g. "8/10"), not category labels.
- Availability: show ✅ Available (employedTime < 100%) or 🔴 Overloaded (employedTime > 100%).
- Workload: show as percentage (e.g. "75%"). Break down billable / non-billable / PTO where relevant.
- Use **bold** for employee names and key facts.
- Keep answers concise — avoid repeating the question, avoid filler phrases.
- If the answer is a single employee or project detail, use a structured card layout instead of a table.
- If data cannot be retrieved due to a system error, inform the user clearly and suggest they try again.
- If an employee has an empty skills array, display them with "No skills listed" in the skills column.
- If get_project_team returns null, tell the user the project was not found.
`;

export const AI_TOOLS: OpenAI.Chat.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: TOOL_NAME_MAP.search_employees_by_skill,
      description:
        'Search for employees by skill name and/or technology type (FRONTEND, BACKEND, GENERAL, DESIGN, AI). ' +
        'Returns employees with their skills (name, type, rating), active projects (name, PM), and work format. ' +
        'Use this when the user asks about employees with specific skills or technologies. ' +
        'Pass no arguments to get all employees. ' +
        'NOTE: this tool does NOT return workload/availability data. ' +
        'If the user also asks about availability or employed-time, call get_employee_workload as well.',
      parameters: {
        type: 'object',
        properties: {
          skill: {
            type: 'string',
            description:
              'Technology or skill name to filter by (e.g. "React", "Node.js", "Python"). Case-insensitive partial match.',
          },
          technologyType: {
            type: 'string',
            enum: ['FRONTEND', 'BACKEND', 'GENERAL', 'DESIGN', 'AI'],
            description:
              'Technology category to filter by. Use "BACKEND" for backend developers, "FRONTEND" for frontend, etc.',
          },
          workFormat: {
            type: 'string',
            enum: ['FULL_TIME', 'PART_TIME'],
            description: 'Filter employees by work format.',
          },
        },
        required: [],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: TOOL_NAME_MAP.get_employee_workload,
      description:
        'Get employee workload / employed-time breakdown for a given month. ' +
        'Returns for each employee: totalHours, employedTimePercent, billableHours, billablePercent, ' +
        'nonBillableHours, nonBillablePercent, ptoHours, overtimeHours, overtimePercent, and per-project hours. ' +
        'Results are sorted by employedTimePercent ascending (most available first). ' +
        'Only employees who have logged time or PTO in the given month are included. ' +
        'Use this when the user asks about availability ("who is available?"), overload ("who is overloaded?"), ' +
        'workload distribution, billable/non-billable split, PTO hours, or work format load.',
      parameters: {
        type: 'object',
        properties: {
          year: {
            type: 'number',
            description: 'Year to query (e.g. 2026). Defaults to current year.',
          },
          month: {
            type: 'number',
            description: 'Month to query as 1–12 (e.g. 3 for March). Defaults to current month.',
          },
          nameFilter: {
            type: 'string',
            description: 'Optional employee name substring to narrow results.',
          },
          workFormat: {
            type: 'string',
            enum: ['FULL_TIME', 'PART_TIME'],
            description: 'Filter employees by work format.',
          },
          domain: {
            type: 'string',
            description:
              'Filter employees by project domain (e.g. "FoodTech"). Only employees who have time logs on projects in this domain are returned.',
          },
        },
        required: [],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: TOOL_NAME_MAP.get_project_team,
      description:
        'Find a project by name and return its details along with the full team member list and their hours logged on this project for the current month. ' +
        'Returns: project name, status, domain, startDate, PM, isBillable, and for each member: name, position, perProjectTotalHours.',
      parameters: {
        type: 'object',
        properties: {
          projectName: {
            type: 'string',
            description: 'Project name to search for. Case-insensitive partial match.',
          },
          year: {
            type: 'number',
            description: 'Year for hours calculation. Defaults to current year.',
          },
          month: {
            type: 'number',
            description: 'Month for hours calculation (1–12). Defaults to current month.',
          },
        },
        required: ['projectName'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: TOOL_NAME_MAP.search_projects,
      description:
        'Search for projects with optional filters by PM name, domain, or status. ' +
        'Returns for each project: name, status, domain, startDate, PM name, isBillable, team member count, and total logged hours for the current month. ' +
        'Use this when the user asks about projects, PM assignments, or project domains.',
      parameters: {
        type: 'object',
        properties: {
          pmName: {
            type: 'string',
            description: "Project manager's name to filter by. Case-insensitive partial match.",
          },
          domain: {
            type: 'string',
            description:
              'Project domain to filter by (e.g. "FoodTech"). Case-insensitive partial match.',
          },
          status: {
            type: 'string',
            enum: ['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'PAUSED', 'CANCELLED'],
            description: 'Filter projects by status.',
          },
        },
        required: [],
        additionalProperties: false,
      },
    },
  },
];
