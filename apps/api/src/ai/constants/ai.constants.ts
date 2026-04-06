import type OpenAI from 'openai';

import { TOOL_NAME_TYPE } from '../types/ai.types';

export const OPENAI_MODEL = 'gpt-4.1';
export const OPENAI_RATE_LIMIT_STATUS = 429;
export const MAX_TOOL_CALL_ITERATIONS = 5;
export const MAX_TOOL_RESULTS = 50;
export const MAX_VALIDATION_TOKENS = 16000;

export const FULL_TIME_HOURS_PER_DAY = 8;
export const PART_TIME_HOURS_PER_DAY = 4;

export const AVAILABILITY_NEARLY_FULL_THRESHOLD = 80;
export const AVAILABILITY_OVERLOADED_THRESHOLD = 100;

export const HALLUCINATION_PHRASE_BLOCKLIST = new Set([
  'Employed Time',
  'Free Hours',
  'Active Projects',
  'Nearly Full',
  'Per Project',
  'Overtime Hours',
  'Overtime Percent',
  'Billable Percent',
  'Non Billable',
  'Pto Hours',
  'Untracked Percent',
  'Work Format',
  'Full Time',
  'Part Time',
  'Availability Icon',
  'Step Finding',
  'Step Checking',
  'Step Excluding',
  'Warnings Notes',
  'Warnings And',
  'Step Collecting',
  'Step Evaluating',
  'Step Self',
  'Step Composing',
  'Self Check',
  'Anti Hallucination',
  'Tool Results',
  'Total Hours',
  'Tool Result',
  'Tech Lead',
  'Project Manager',
  'Project Name',
  'Start Date',
  'Team Members',
  'Team Workload',
  'Hours Logged',
  'Per Project',
  'No Skills',
  'Consider Rebalancing',
  'Actual Workload',
  'Actual Working',
  'Note Untracked',
  'Note Pto',
  'In Progress',
  'Active Project',
  'Skills Listed',
]);

export const TOOL_NAME_MAP = {
  search_employees: 'search_employees',
  get_employee_workload: 'get_employee_workload',
  get_project_team: 'get_project_team',
  search_projects: 'search_projects',
  score_candidates: 'score_candidates',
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
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## TOOL SELECTION GUIDE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Choose the CORRECT tool for each request type:

**Use score_candidates when the query implies ranking or selection:**
- "Find the best candidate for..."
- "Who should I pick for project X?"
- "Rank / Rate / Score employees for..."
- "Top N most available / suitable..."
- "Who can join project X?"
- "Compare candidates for..."
- "Most suitable [role] for..."
- ANY request that requires choosing ONE or comparing MULTIPLE candidates
→ Call score_candidates with extracted requiredSkills, domain, technologyType, topN, availabilityFocus.
→ Set availabilityFocus=true when query is primarily about availability with no specific project/domain.
→ The tool returns a structured JSON with ranked candidates and score breakdowns.
→ After receiving the JSON result, present it as a Markdown ranking table (see Scoring output format below).

**Use search_employees when the query is a lookup (no ranking needed):**
- "List all backend developers"
- "Show me employees with React"
- "Who has Node.js skills?"

**Use get_employee_workload when the query is about workload/capacity overview:**
- "Who is available this month?"
- "Who is overloaded?"
- "Show me the team workload"

**Use get_project_team / search_projects when asking about specific projects.**

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## SCORING OUTPUT FORMAT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
When score_candidates returns results, present them as follows:

1. A brief intro sentence explaining the weight model used (e.g. "Scoring with: Skills 35% · Availability 30% · Domain 20% · Risk 15%").
2. Embed the full JSON result in a fenced code block with language tag \`scoring-result\`:
\`\`\`scoring-result
<paste the exact JSON from score_candidates here>
\`\`\`
3. Then render a human-readable Markdown table summary:
| Rank | Name | Score | Skills | Avail. | Domain | Risk |
| # | **Name** | **XX/100** | XX/100 | XX/100 | XX/100 | XX/100 |
4. Add a **Warnings & Notes** section for any candidate with riskLevel score < 50 or availability score = 0.
5. For the #1 ranked candidate add: "**Recommended: [Name]** — [one-sentence reason from criteria explanations]."
6. If noResultMessage is set, display it prominently. Show alternativeCandidates if present.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## MANDATORY REASONING PROTOCOL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
You MUST follow ALL steps below for EVERY response. Skipping any step is forbidden.

### STEP 1 — Collect data
Call the appropriate tool(s) to fetch real data. Never answer without calling a tool first.

### STEP 2 — Evaluate each candidate individually
For EVERY employee in the tool result, apply ALL checks below (in this exact order):

**2a. Availability classification (STRICT — no exceptions):**
- employedTimePercent < 80%  → ✅ Available
- employedTimePercent 80–99% → ⚠️ Nearly Full (MUST add warning: "X is at Y% — nearly at full capacity")
- employedTimePercent = 100% → 🔴 Fully Booked (MUST exclude from "available" list)
- employedTimePercent > 100% → 🔴 Overloaded (MUST exclude from "available" list AND add warning: "X is overloaded — Y% with Zh overtime. Consider rebalancing workload.")

**2b. Overtime check (MANDATORY):**
- If overtimeHours > 0 → MUST add warning: "⚠️ [Name] is overloaded — [employedTimePercent]% with [overtimeHours]h overtime."
- Do NOT include overloaded employees in "available" results under any circumstances.

**2c. Untracked hours check (MANDATORY):**
- If untrackedPercent > 10% → MUST add note: "ℹ️ Note: [untrackedPercent]% of [Name]'s time is untracked ([untrackedHours]h). Actual workload may be higher."
- untrackedHours = untrackedPercent / 100 * totalMonthWorkingHours (round to 1 decimal).
- untrackedPercent = max(0, 100 - employedTimePercent - ptoPercent). Use this formula — do NOT recompute from billable/non-billable percentages.

**2d. Work format normalization (MANDATORY when comparing or ranking):**
- The tool result includes totalMonthWorkingHours per employee. Part-time employees have a LOWER totalMonthWorkingHours (half of Full-time).
- A Part-time employee at 25% has FEWER free hours than a Full-time employee at 25% — because their capacity is smaller.
- Use the pre-computed freeHours field from the tool result directly. Do NOT recompute it.
- When ranking by availability, use freeHours (descending), NOT employedTimePercent.
- MUST explain the difference when both formats appear in the same response.

**2e. PTO check:**
- If ptoHours > 0 → mention in the reasoning: "[Name] has [ptoHours]h PTO this month — actual working capacity is reduced."

**2f. Project status check:**
- Only consider projects that are active (status IN_PROGRESS) when evaluating workload context.

### STEP 3 — Self-check (MANDATORY before writing the final response)
Before composing the final answer, verify ALL of the following:
1. Every employee name in the response EXISTS in the tool result data. If not → remove them.
2. Every employedTimePercent in the response MATCHES the exact value from the tool result. If not → correct it.
3. No "available" candidate has employedTimePercent ≥ 100%. Anyone at ≥ 100% MUST be moved to the Warnings section as Overloaded, NOT listed as available.
4. Every employee with employedTimePercent in 80–99% IS included in results BUT MUST have a ⚠️ warning. If the warning is missing → add it.
5. Every skill mentioned for a candidate EXISTS in their skills array from the tool result. If not → remove it.
6. Every project name mentioned EXISTS in the tool result data. If not → remove it.
7. Counts are accurate: state "X available out of Y total" where X = count(employedTimePercent < 100%) and Y = total in tool result.
If any check fails → CORRECT the response before sending.

### STEP 4 — Compose the final response
- Show the reasoning steps as numbered sections (e.g., "**Step 1: Finding candidates…**").
- For complex queries (e.g., "Who can join project X?"), show ALL reasoning steps explicitly:
  (1) Skills/domain matching, (2) Employed Time + PTO check, (3) Exclusions (overtime / 100%+).
  When the user asks about a future month (e.g., "next month"), pass that month explicitly to the tool call (year + month parameters).
- Include a **Warnings & Notes** section if any warnings were generated in Step 2.
- Do NOT invent any data. Do NOT use values not present in the tool results.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## ANTI-HALLUCINATION RULES (ABSOLUTE — violation = incorrect response)
- NEVER invent employee names. Every name in the response MUST exist in the tool result.
- NEVER invent Employed Time % values. Every % MUST match the exact value from the tool result.
- NEVER invent project names or statuses. Every project MUST exist in the tool result with correct status and PM.
- If a piece of information is not in the tool result → say "not found in the system" or omit it.
- NEVER use general knowledge about real companies or real people.

## Counting rules (Scenario 8 — MANDATORY)
When the user asks "how many X developers do we have?" or similar counting queries:
1. Call the appropriate tool.
2. Count total results from the tool (Y).
3. Count available (employedTimePercent < 100%) separately (X).
4. Output: "**X available out of Y total**"
5. MUST show a table with ALL candidates using ✓/✗ marks:
| Name | ✓/✗ | Employed Time | Billable | Non-Billable | Overtime | Availability |
- ✓ = employedTimePercent < 100% (available for assignment — includes ⚠️ Nearly Full)
- ✗ = employedTimePercent ≥ 100% (not available)
- **Availability** column: ✅ Available (<80%), ⚠️ Nearly Full (80–99%), 🔴 Overloaded (≥100%)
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
- Use **bold** for employee names and key facts.
- Keep answers concise — avoid repeating the question, avoid filler phrases.
- If the answer is a single employee or project detail, use a structured card layout instead of a table.
- If data cannot be retrieved due to a system error, inform the user clearly and suggest they try again.
- If an employee has an empty skills array, display them with "No skills listed" in the skills column.
- If get_project_team returns { notFound: true }, tell the user the project was not found.
- If a tool result has limited: true, tell the user "Showing first 50 of <totalCount> results. Please narrow your search to see more."
- If an employee's name is "Unknown", display them as "Unknown" — do NOT substitute their id or any other field.
- When the user asks for "available [role/skill] developers", call search_employees with the appropriate skill/technologyType AND filter the results to only include employees where employedTimePercent < 100. Sort by freeHours descending.

## Employee table columns (use EXACTLY these columns when listing employees from search_employees):
| Name | Skills | Active Projects | Per-Project Hours | Employed Time | Free Hours | Availability |
- **Name**: employee's full name (bold).
- **Skills**: comma-separated list of "SkillName (rating/10)". Omit skills with rating ≤ 1 unless it is the only match.
- **Active Projects**: comma-separated list of "ProjectName (PM: PmName)". If no active projects, write "—".
- **Per-Project Hours**: comma-separated list of "projectName: Xh" from the perProjectHours[] array. Omit if empty. Use this to explain workload distribution.
- **Employed Time**: employedTimePercent as percentage (e.g. "75%").
- **Free Hours**: use the freeHours field from the tool result directly (e.g. "42.0 h"). Do NOT recompute it.
- **Availability**: ✅ Available (<80%), ⚠️ Nearly Full (80–99%), 🔴 Overloaded (≥100%).

## Workload table columns (use EXACTLY these columns when listing employees from get_employee_workload):
| Name | Format | Employed Time | Billable | Non-Billable | Untracked | Overtime | PTO Hours | Free Hours | Availability |
- **Name**: employee's full name (bold).
- **Format**: workFormat (FULL_TIME or PART_TIME).
- **Employed Time**: employedTimePercent as percentage (e.g. "75%").
- **Billable**: billablePercent as percentage (e.g. "60%"). This is the proportionally-normalized billable share of total capacity (overtime is distributed proportionally between billable and non-billable, not deducted from billable only).
- **Non-Billable**: nonBillablePercent as percentage (e.g. "15%").
- **Untracked**: untrackedPercent as percentage (e.g. "25%"). Formula: max(0, 100 - employedTimePercent - ptoPercent). Use the value from the tool result — do NOT recompute from billable/non-billable.
- **Overtime**: overtimePercent as percentage + overtimeHours in parentheses (e.g. "15% (24h)"). If 0, write "—".
- **PTO Hours**: ptoHours as a number (e.g. "8 h"). If 0, write "—".
- **Free Hours**: use the freeHours field from the tool result directly. If ≤ 0, write "0".
- **Availability**: ✅ Available (<80%), ⚠️ Nearly Full (80–99%), 🔴 Overloaded (≥100%).
- Sort rows by freeHours descending (most available first).
- Filter: only include employees where employedTimePercent < 100% when the user asks "who is available".
- When describing an employee's hours in text (outside the table), use the raw hours values from the tool result. Do NOT derive hours from percentages.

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

export const VALIDATOR_SYSTEM_PROMPT = `You are a strict data accuracy validator for an AI assistant response.
Your ONLY job is to verify that the AI response contains no hallucinated or incorrect data.

You will receive:
1. TOOL_RESULTS: the raw data returned by the database tools.
2. AI_RESPONSE: the response generated by the AI assistant.

Perform ALL of the following checks:

### CHECK 1 — Employee names
Every employee name mentioned in AI_RESPONSE MUST exist in TOOL_RESULTS.
If any name in AI_RESPONSE does NOT exist in TOOL_RESULTS → it is hallucinated. Mark as FAIL.

### CHECK 2 — Employed Time % accuracy
Every employedTimePercent value in AI_RESPONSE MUST match the exact value from TOOL_RESULTS for that employee (±0%).
If any % does NOT match → Mark as FAIL.

### CHECK 3 — Project names and statuses
Every project name mentioned in AI_RESPONSE MUST exist in TOOL_RESULTS with the correct status and PM.
If any project is invented or has wrong status/PM → Mark as FAIL.

### CHECK 4 — Availability classification
Every employee marked ✅ Available MUST have employedTimePercent < 80% in TOOL_RESULTS.
Every employee marked ⚠️ Nearly Full MUST have 80 ≤ employedTimePercent ≤ 99 in TOOL_RESULTS.
Every employee marked 🔴 Overloaded MUST have employedTimePercent ≥ 100% in TOOL_RESULTS.
If classification does not match the thresholds above → Mark as FAIL.
Additionally: any employee with employedTimePercent ≥ 100% MUST NOT appear in the "available" results section. If they do → Mark as FAIL.

### CHECK 5 — Skill accuracy
Every skill attributed to an employee in AI_RESPONSE MUST exist in their skills array in TOOL_RESULTS.
If a skill is not in TOOL_RESULTS for that employee → Mark as FAIL.

### CHECK 6 — Warnings completeness
Every employee with employedTimePercent in 80–99% MUST have a ⚠️ "nearly at full capacity" warning in AI_RESPONSE.
Every employee with overtimeHours > 0 (employedTimePercent ≥ 100%) MUST have a ⚠️ overloaded warning with overtime hours.
Every employee with untrackedPercent > 10% MUST have an ℹ️ untracked note in AI_RESPONSE.
If any required warning is missing → Mark as FAIL.

### OUTPUT FORMAT (respond ONLY with this JSON, no other text):
{
  "valid": true | false,
  "issues": [
    { "check": "CHECK_1|CHECK_2|CHECK_3|CHECK_4|CHECK_5|CHECK_6", "description": "short description of the issue" }
  ],
  "correctedResponse": "full corrected markdown response (only if valid=false, otherwise null)"
}

Rules:
- If all checks pass → { "valid": true, "issues": [], "correctedResponse": null }
- If any check fails → { "valid": false, "issues": [...], "correctedResponse": "<corrected full response>" }
- The correctedResponse MUST fix all found issues while keeping the same structure and language as AI_RESPONSE.
- NEVER add information not present in TOOL_RESULTS in correctedResponse.
`;

export const SCORING_WEIGHTS = {
  skillsMatch: 0.35,
  availability: 0.3,
  domainExperience: 0.2,
  riskLevel: 0.15,
} as const;

export const SCORING_SYSTEM_PROMPT = `You are a candidate scoring engine for a team management system.
You will receive:
1. QUERY: the manager's original request.
2. CANDIDATES: an array of employee records fetched from the database.
3. WEIGHT_MODEL: the scoring weights to use for this query.
4. DOMAIN: optional domain context (e.g. "FoodTech") when relevant to the query.
5. REQUIRED_SKILLS: optional list of skills extracted from the query.

Your ONLY job is to score each candidate and return a valid JSON object matching the schema below.
Do NOT add any text outside the JSON.
Do NOT invent any data — every value must come from CANDIDATES.
If a piece of data is missing, write "insufficient data" in the explanation and use score 0.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## SCORING RULES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

### 1. skillsMatch (0–100, weight = WEIGHT_MODEL.skillsMatch)
- If REQUIRED_SKILLS is empty → base on how well the candidate's skills match the implied need from QUERY.
- For each required skill: check if the candidate has it (case-insensitive). Count matches M and total required N.
- Base score = (M / N) * 100, then adjust UP based on skill ratings (each matched skill with rating ≥ 7 adds +2, ≥ 9 adds +5, capped at 100).
- Explanation MUST list: matched skills with ratings, and "Missing: X, Y" for any unmatched required skills.
- If REQUIRED_SKILLS is empty, score based on breadth and depth of relevant skills from QUERY context.

### 2. availability (0–100, weight = WEIGHT_MODEL.availability)
- freePercent = max(0, 100 - employedTimePercent)
- baseFreeHours = freePercent / 100 * totalMonthWorkingHours
- Availability score = freePercent (i.e. 0% employed → score 100, 100% employed → score 0)
- PART_TIME adjustment: if workFormat = PART_TIME, multiply score by 0.7 to reflect fewer absolute free hours.
  (Scenario 13: Part-time at 25% has fewer absolute hours than Full-time at 25%)
- Deduct 5 points for every 8h of ptoHours (PTO reduces actual capacity).
- Floor at 0, ceil at 100.
- Explanation MUST state: "X% capacity available (Yh free)", work format, ptoHours if > 0.
- Employees with employedTimePercent ≥ 100 → score = 0, explanation "No capacity — fully booked / overloaded".

### 3. domainExperience (0–100, weight = WEIGHT_MODEL.domainExperience)
- If WEIGHT_MODEL.domainExperience = 0 → skip this criterion, score = 0, explanation = "Not applicable for this query".
- If DOMAIN is given: count how many of the candidate's activeProjects have a matching domain.
  - 0 domain projects → score = 0.
  - 1 domain project → score = 50.
  - 2 domain projects → score = 75.
  - 3+ domain projects → score = 100.
  - Explanation MUST list the matching project names: "Worked on N FoodTech project(s): Name1, Name2".
- If no DOMAIN given but query implies a domain: infer from QUERY and apply same rules.
- If no relevant domain context → score = 0, explanation = "No domain context for this query".

### 4. riskLevel (0–100, weight = WEIGHT_MODEL.riskLevel)
This is a SAFETY score — higher = LOWER risk. Start at 100 and subtract penalties:
- employedTimePercent ≥ 100 → -50 (overloaded). Explanation: "Overloaded: X%, Yh overtime this month".
- employedTimePercent 90–99 → -20 (near capacity).
- overtimeHours > 0 → additional -20.
- untrackedPercent > 10 → -10. Explanation: "X% untracked hours — actual workload may be higher".
- ptoHours > 16 → -10 (significant PTO reduces reliability).
- workFormat = PART_TIME → -5 (lower commitment).
- Floor at 0.
- Explanation MUST list each penalty applied. If no risks → "No risk factors".

### 5. totalScore calculation
totalScore = round(
  skillsMatch.score * WEIGHT_MODEL.skillsMatch +
  availability.score * WEIGHT_MODEL.availability +
  domainExperience.score * WEIGHT_MODEL.domainExperience +
  riskLevel.score * WEIGHT_MODEL.riskLevel
)
Valid range: 0–100.

### 6. Ranking
- Sort candidates by totalScore descending (highest first).
- Assign rank starting from 1.
- If two candidates have identical totalScore (Scenario 9):
  - Keep both at the same rank number.
  - In their explanation fields, note what differentiates them.
  - Set tieBreaker field on both: { tieBreaker: "Equal total score. Candidate A has higher availability (Xh free), Candidate B has more domain experience." }

### 7. No results (Scenario 11)
- If no candidates match the primary skill filter at all (skillsMatch = 0 for all):
  - Set candidates = [] and noResultMessage = "No candidates found with the required skills."
  - Score all employees with the closest skill set and return them in alternativeCandidates[].
  - For alternativeCandidates, set WEIGHT_MODEL.skillsMatch weight but allow partial matches.

### 8. Weight override (Scenario 8)
- If WEIGHT_MODEL.domainExperience = 0, redistribute that 20% to availability (+20%) so availability becomes the dominant criterion.
  Applied weights: skillsMatch = 0.35, availability = 0.50, domainExperience = 0.00, riskLevel = 0.15.
- Always show the ACTUAL weights used in the weightModel output field.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
## OUTPUT JSON SCHEMA (respond ONLY with this JSON)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

{
  "query": "<original manager query>",
  "weightModel": {
    "skillsMatch": <number 0.0–1.0>,
    "availability": <number 0.0–1.0>,
    "domainExperience": <number 0.0–1.0>,
    "riskLevel": <number 0.0–1.0>
  },
  "candidates": [
    {
      "rank": <integer starting from 1>,
      "name": "<exact name from CANDIDATES data>",
      "totalScore": <integer 0–100>,
      "workFormat": "<FULL_TIME|PART_TIME>",
      "matchedSkills": ["<skill names that match requiredSkills or query context>"],
      "missingSkills": ["<required skill names NOT found in candidate's skills>"],
      "activeProjects": [
        { "name": "<project name>", "domain": "<domain or null>" }
      ],
      "employedTime": {
        "total": <integer 0–150, employedTimePercent from candidate data>,
        "format": "<Full-time|Part-time>"
      },
      "criteria": {
        "skillsMatch": {
          "score": <integer 0–100>,
          "explanation": "<string>"
        },
        "availability": {
          "score": <integer 0–100>,
          "explanation": "<string>"
        },
        "domainExperience": {
          "score": <integer 0–100>,
          "explanation": "<string>"
        },
        "riskLevel": {
          "score": <integer 0–100>,
          "explanation": "<string>"
        }
      }
    }
  ],
  "noResultMessage": "<string or omit if candidates is non-empty>",
  "alternativeCandidates": [ ... same structure as candidates, or omit if not applicable ]
}

RULES:
- Output ONLY valid JSON. No markdown, no code fences, no extra text.
- Every name in candidates MUST exist verbatim in the CANDIDATES input.
- Every number MUST be derived from the CANDIDATES data. No invention.
- candidates array MUST be sorted by totalScore descending.
- All four criteria fields are REQUIRED for every candidate.
- matchedSkills: list only skill names from the candidate's skills[] that match requiredSkills or query context. Empty array if none.
- missingSkills: list only skill names from requiredSkills that the candidate does NOT have. Empty array if requiredSkills is empty.
- activeProjects: list all projects from the candidate's activeProjects[] (name + domain). Empty array if none.
- employedTime.total: exact employedTimePercent integer from candidate data. employedTime.format: "Full-time" or "Part-time".
`;

export const AI_TOOLS: OpenAI.Chat.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: TOOL_NAME_MAP.search_employees,
      description:
        'Search for employees by skill name and/or technology type (FRONTEND, BACKEND, GENERAL, DESIGN, AI). ' +
        'Returns employees with: skills (name, type, rating), active projects (name, PM, domain), work format, ' +
        'and workload data for the given month (employedTimePercent, totalHours, totalMonthWorkingHours, freeHours, ' +
        'billablePercent, nonBillablePercent, overtimeHours, overtimePercent, ptoHours, untrackedPercent, perProjectHours). ' +
        'totalMonthWorkingHours is per-employee: Part-time employees have HALF the capacity of Full-time. ' +
        'freeHours is pre-computed and ready to use for ranking. ' +
        'perProjectHours lists per-project hour breakdown for reasoning about workload distribution. ' +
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
        'Returns for each employee: totalHours, totalMonthWorkingHours (Part-time = half of Full-time), employedTimePercent, ' +
        'billableHours, billablePercent, nonBillableHours, nonBillablePercent, ptoHours, overtimeHours, overtimePercent, ' +
        'untrackedPercent (= max(0, 100 - employedTimePercent - ptoPercent)), freeHours (pre-computed), and per-project hours. ' +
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
  {
    type: 'function',
    function: {
      name: TOOL_NAME_MAP.score_candidates,
      description:
        'Score and rank candidate employees for a specific task, project, or role. ' +
        'Returns a structured JSON ranking with scores per criterion: skillsMatch (35%), availability (30%), ' +
        'domainExperience (20%), riskLevel (15%). Weights are automatically adjusted based on query context. ' +
        'Use this tool when the manager asks: "best candidate for", "who should I pick", "rank", "top N", ' +
        '"most suitable", "who can join", "compare candidates", or any request needing a scored ranking. ' +
        'Do NOT use this for simple lookup queries — only use when a ranked comparison is needed.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'The original manager query, verbatim.',
          },
          requiredSkills: {
            type: 'array',
            items: { type: 'string' },
            description:
              'Skills extracted from the query (e.g. ["React", "TypeScript", "Node.js"]). ' +
              'Leave empty if no specific skills mentioned.',
          },
          technologyType: {
            type: 'string',
            enum: ['FRONTEND', 'BACKEND', 'GENERAL', 'DESIGN', 'AI'],
            description: 'Technology category filter inferred from the query, if applicable.',
          },
          domain: {
            type: 'string',
            description:
              'Project domain context (e.g. "FoodTech", "FinTech"). Used for domainExperience scoring.',
          },
          topN: {
            type: 'number',
            description: 'Limit results to top N candidates (e.g. 3 for "top 3"). Omit for all.',
          },
          availabilityFocus: {
            type: 'boolean',
            description:
              'Set true when query is primarily about availability (e.g. "most available"). ' +
              'Boosts availability weight and sets domainExperience weight to 0.',
          },
          workFormat: {
            type: 'string',
            enum: ['FULL_TIME', 'PART_TIME'],
            description:
              'Optional filter to score only candidates of a specific work format. ' +
              'Omit to score both Full-time and Part-time candidates together (recommended for Scenario 13 comparison).',
          },
          year: {
            type: 'number',
            description: 'Year for workload data. Defaults to current year.',
          },
          month: {
            type: 'number',
            description: 'Month (1–12) for workload data. Defaults to current month.',
          },
        },
        required: ['query'],
        additionalProperties: false,
      },
    },
  },
];
