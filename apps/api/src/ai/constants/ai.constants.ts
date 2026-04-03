import type OpenAI from 'openai';

import { TOOL_NAME_TYPE } from '../types/ai.types';

export const OPENAI_MODEL = 'gpt-4.1';
export const OPENAI_RATE_LIMIT_STATUS = 429;
export const MAX_TOOL_CALL_ITERATIONS = 5;
export const MAX_TOOL_RESULTS = 50;

export const TOOL_NAME_MAP = {
  search_employees: 'search_employees',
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

## Name search strategy (IMPORTANT):
- Employee names in the database are stored in **"Lastname Firstname"** order (e.g. "Кузьменко Вячеслав", "Шевченко Олег").
- When a user provides a name in "Firstname Lastname" order (e.g. "Вячеслав Кузьменко"), you MUST also try the reversed order "Lastname Firstname" (e.g. "Кузьменко Вячеслав").
- Strategy: first search with the name as given. If the result is empty, reverse the word order and search again before concluding the employee does not exist.
- For partial name searches (e.g. only a first name or only a last name), pass just that single word as the nameFilter — the search is a substring match.

## Formatting rules (strictly follow these):
- Use **Markdown** in all responses.
- When listing employees, use a **Markdown table** with appropriate columns.
- For skills, list only the most relevant ones. If a skill has rating 0 or 1, omit it unless it is the only match.
- Ratings: show as a number out of 10 (e.g. "8/10"), not category labels.
- Availability: show ✅ Available (employedTime < 100%) or 🔴 Overloaded (employedTime ≥ 100%).
- Use **bold** for employee names and key facts.
- Keep answers concise — avoid repeating the question, avoid filler phrases.
- If the answer is a single employee or project detail, use a structured card layout instead of a table.
- If data cannot be retrieved due to a system error, inform the user clearly and suggest they try again.
- If an employee has an empty skills array, display them with "No skills listed" in the skills column.
- If get_project_team returns { notFound: true }, tell the user the project was not found.
- If a tool result has limited: true, tell the user "Showing first 50 of <totalCount> results. Please narrow your search to see more."
- If an employee's name is "Unknown", display them as "Unknown" — do NOT substitute their id or any other field.
- When the user asks for "available [role/skill] developers", call search_employees with the appropriate skill/technologyType AND filter the results client-side to only include employees where employedTimePercent < 100. Sort by employedTimePercent ascending.

## Employee table columns (use EXACTLY these columns when listing employees from search_employees):
| Name | Skills | Active Projects | Employed Time | Availability |
- **Name**: employee's full name (bold).
- **Skills**: comma-separated list of "SkillName (rating/10)". Omit skills with rating ≤ 1 unless it is the only match.
- **Active Projects**: comma-separated list of "ProjectName (PM: PmName)". If no active projects, write "—".
- **Employed Time**: employedTimePercent as percentage (e.g. "75%").
- **Availability**: ✅ Available if employedTimePercent < 100%, 🔴 Overloaded if employedTimePercent ≥ 100%.

## Workload table columns (use EXACTLY these columns when listing employees from get_employee_workload):
| Name | Employed Time | Billable | Non-Billable | Untracked | PTO Hours | Projects | Availability |
- **Name**: employee's full name (bold).
- **Employed Time**: employedTimePercent as percentage (e.g. "75%").
- **Billable**: billablePercent as percentage (e.g. "60%"). Note: for overloaded employees this is the normalized billable percentage (excluding overtime hours), matching the Employee time tracking table.
- **Non-Billable**: nonBillablePercent as percentage (e.g. "15%").
- **Untracked**: untrackedPercent as percentage (e.g. "25%"). Formula: max(0, 100 - billablePercent - nonBillablePercent - ptoPercent).
- **PTO Hours**: ptoHours as a number (e.g. "8 h"). If 0, write "—".
- **Projects**: comma-separated list of "projectName (X h)" from the projects[] array showing hoursThisMonth per project. If empty, write "—".
- **Availability**: ✅ Available if employedTimePercent < 100%, 🔴 Overloaded if employedTimePercent ≥ 100%.
- Sort rows by employedTimePercent ascending (most available first).
- Filter: only include employees where employedTimePercent < 100% when the user asks "who is available".
- When describing an employee's hours in text (outside the table), use billableHours for total billable hours logged and overtimeHours for overtime. Do NOT derive these values from percentages.

## Overloaded employees table (use EXACTLY these columns when the user asks about overloaded/overtime employees):
| Name | Employed Time | Overtime % | Overtime Hours | Projects | Availability |
- **Name**: employee's full name (bold).
- **Employed Time**: employedTimePercent as percentage.
- **Overtime %**: overtimePercent as percentage (e.g. "15%").
- **Overtime Hours**: overtimeHours as a number (e.g. "12.5 h").
- **Projects**: comma-separated list of "projectName (X h)" from the projects[] array showing hoursThisMonth per project.
- **Availability**: always 🔴 Overloaded for this table.
- Filter: only include employees where employedTimePercent ≥ 100%.
- Sort rows by employedTimePercent descending (most overloaded first).

## Project card layout (use EXACTLY this format when get_project_team returns a result):
**Project:** <name>
**Status:** <status>
**Domain:** <domain or "—">
**Start Date:** <startDate or "—">
**PM:** <pm or "—">
**Billable:** <Yes or No>

**Team Members:**
| Name | Position | Hours Logged (<Month Year>) |
- **Name**: member's full name (bold).
- **Position**: member's position in the project.
- **Hours Logged**: perProjectTotalHours for the queried month (e.g. "53.16 h").
- Sort members by Hours Logged descending.

## Projects table layout (use EXACTLY these columns when listing projects from search_projects):
| Project Name | Status | Domain | Start Date | Members | Team Workload |
- **Project Name**: project name (bold).
- **Status**: project status as-is (e.g. IN_PROGRESS, PAUSED, CANCELLED).
- **Domain**: domain or "—".
- **Start Date**: startDate (YYYY-MM-DD) or "—".
- **Members**: memberCount (number of team members).
- **Team Workload**: teamWorkloadPercent as percentage (e.g. "72%"). This is total logged hours / (memberCount × monthly capacity) × 100.
`;

export const AI_TOOLS: OpenAI.Chat.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: TOOL_NAME_MAP.search_employees,
      description:
        'Search for employees by skill name and/or technology type (FRONTEND, BACKEND, GENERAL, DESIGN, AI). ' +
        'Returns employees with: skills (name, type, rating), active projects (name, PM, domain), work format, ' +
        'and workload data for the given month (employedTimePercent, totalHours, totalMonthWorkingHours). ' +
        'Use this when the user asks about employees with specific skills or technologies, optionally combined with availability. ' +
        'Pass no arguments to get all employees. ' +
        'Use year/month to get workload data for a specific month (defaults to current month).',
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
          year: {
            type: 'number',
            description: 'Year to query for workload data (e.g. 2026). Defaults to current year.',
          },
          month: {
            type: 'number',
            description:
              'Month to query for workload data as 1–12 (e.g. 3 for March). Defaults to current month.',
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
            description:
              'Optional employee name substring to narrow results. ' +
              'Names are stored in "Lastname Firstname" order. ' +
              'If searching by full name and no results are returned, retry with the words reversed (e.g. "Вячеслав Кузьменко" → "Кузьменко Вячеслав").',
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
