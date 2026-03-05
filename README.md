# Time Tracking App

Modern full-stack monorepo with **Turborepo**, **pnpm**, **React**, **NestJS**, and **Prisma**.

## Structure

```
apps/
├── web/                    # React + Vite + shadcn/ui
└── api/                    # NestJS + Prisma
packages/
└── database/               # Prisma schema + client
tooling/
├── eslint-config/          # Shared ESLint configs
├── prettier-config/        # Shared Prettier config
└── typescript-config/      # Shared TypeScript configs
```

## Quick Start

```bash
# Install dependencies
pnpm install

# Start PostgreSQL
docker compose up -d

# Setup database
pnpm db:generate
pnpm db:push
pnpm db:seed
pnpm db:studio

# Start dev servers
pnpm dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Commands

```bash
pnpm dev          # Start all apps
pnpm build        # Build all apps
pnpm lint         # Lint code
pnpm type-check   # Type check
pnpm format       # Format code

pnpm db:generate  # Generate Prisma client
pnpm db:push      # Push schema to DB
pnpm db:migrate   # Run migrations
pnpm db:studio    # Open Prisma Studio
```

## Tech Stack

- **Frontend**: React 19, Vite, shadcn/ui, Tailwind CSS
- **Backend**: NestJS, Express
- **Database**: PostgreSQL, Prisma
- **Monorepo**: Turborepo, pnpm workspaces
- **Quality**: Husky, commitlint, lint-staged, ESLint, Prettier

## Git Hooks

Pre-commit hooks automatically:

- Format code with Prettier
- Fix linting issues with ESLint
- Validate commit messages (conventional commits)

### Commit Format

```
feat: add user authentication
fix: resolve database connection issue
docs: update README
```

Valid types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`

**Frontend:**

```bash
cd apps/web
pnpm preview
```

**Backend:**

```bash
cd apps/api
pnpm start:prod
```

## 📚 Learn More

- [Turborepo Documentation](https://turbo.build/repo/docs)
- [pnpm Documentation](https://pnpm.io/)
- [Vite Documentation](https://vitejs.dev/)
- [NestJS Documentation](https://nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/)
- [Docker Documentation](https://docs.docker.com/)

---

## ⏱️ Time Tracking Architecture

Employees log work hours per project per day. Each entry has a date, hours, and a description of what was done. Managers can see which days an employee didn't log anything.

### Model

```prisma
model TimeLog {
  id          String   @id @default(uuid())
  userId      String   @map("user_id")
  projectId   String   @map("project_id")
  date        DateTime @db.Date
  hours       Decimal  @db.Decimal(4, 2)
  description String

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user    User    @relation(...)
  project Project @relation(...)

  @@map("time_log")
}
```

`date` is a plain `DATE` (no time component) to avoid timezone issues. `hours` is `DECIMAL(4,2)` to support half-hours. `description` is required and non-nullable.

### Business rules

- Multiple entries per day are allowed — across different projects or even the same one (multiple sessions)
- Total hours across all entries for a given day must not exceed 24
- Entries can be created or edited for past dates — no restrictions
- Only the entry owner can read, update, or delete it
- Managers can read logs for any employee

### 24h constraint

Before every create or update, the service runs a `SUM(hours)` for `(userId, date)`. On update, the existing record is excluded from the sum so its hours aren't counted twice. If the new total would exceed 24 — `400 Bad Request`.

### Endpoints

All routes are under `/time-logs` and require a JWT access token.

**Employee:**

| Method   | Path                                | Description                                          |
| -------- | ----------------------------------- | ---------------------------------------------------- |
| `POST`   | `/time-logs`                        | Create an entry                                      |
| `GET`    | `/time-logs/my`                     | Own entries, filterable by `projectId`, `from`, `to` |
| `GET`    | `/time-logs/my/daily-summary?date=` | Total hours + remaining for a day                    |
| `GET`    | `/time-logs/:id`                    | Single entry (owner only)                            |
| `PUT`    | `/time-logs/:id`                    | Update entry (owner only)                            |
| `DELETE` | `/time-logs/:id`                    | Delete entry (owner only)                            |

**Manager** (`MANAGER` / `ADMIN` role required):

| Method | Path                                          | Description                                                    |
| ------ | --------------------------------------------- | -------------------------------------------------------------- |
| `GET`  | `/time-logs`                                  | All entries, filterable by `userId`, `projectId`, `from`, `to` |
| `GET`  | `/time-logs/manager/report?userId=&from=&to=` | Per-day hours map for an employee — missing days = not logged  |

### Manager report example

```json
{
  "userId": "...",
  "loggedDates": {
    "2026-02-02": 10.5,
    "2026-02-03": 8,
    "2026-02-05": 6.25
  }
}
```

Days absent from `loggedDates` within the requested range have zero hours logged.
