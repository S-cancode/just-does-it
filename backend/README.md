# Remind AI - Supabase Backend

Backend for the Remind AI mobile app using Supabase (PostgreSQL + Auth + Edge Functions).

## Prerequisites

- [Supabase CLI](https://supabase.com/docs/guides/cli) (v2.0+)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (for local development)
- [Deno](https://deno.land/) (for Edge Functions development)

## Local Development Setup

### 1. Install Supabase CLI

```bash
# macOS
brew install supabase/tap/supabase

# Or via npm
npm install -g supabase
```

### 2. Start Local Supabase Stack

```bash
cd backend
supabase start
```

This starts local instances of:
- PostgreSQL database (port 54322)
- Supabase Studio (http://localhost:54323)
- Auth server
- Edge Functions runtime

### 3. Environment Variables

After `supabase start`, you'll see output with local credentials. Create a `.env` file:

```bash
# From supabase start output
SUPABASE_URL=http://localhost:54321
SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>

# For AI Help Edge Function
OPENAI_API_KEY=<your-openai-key>
```

### 4. Set Edge Function Secrets (Local)

```bash
supabase secrets set OPENAI_API_KEY=<your-openai-key>
```

### 5. Run Database Migrations

```bash
supabase db reset
```

This applies all migrations in `supabase/migrations/`.

### 6. Serve Edge Functions Locally

```bash
supabase functions serve
```

## Project Structure

```
backend/
├── supabase/
│   ├── config.toml              # Supabase project config
│   ├── migrations/              # SQL migrations
│   │   └── 00001_initial_schema.sql
│   └── functions/               # Edge Functions
│       ├── tasks/               # Task CRUD
│       ├── ai-help/             # AI assistance
│       └── _shared/             # Shared utilities
├── .env.example
├── .gitignore
└── README.md
```

## API Endpoints

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/functions/v1/tasks` | List tasks (with optional date filters) |
| POST | `/functions/v1/tasks` | Create a task |
| PUT | `/functions/v1/tasks/:id` | Update a task |
| DELETE | `/functions/v1/tasks/:id` | Delete a task |

Query parameters for GET:
- `from` - Start date (YYYY-MM-DD)
- `to` - End date (YYYY-MM-DD)

### AI Help

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/functions/v1/ai-help` | Generate AI assistance for a task |

Request body:
```json
{
  "taskId": "uuid",
  "sectionType": "checklist" | "steps" | "call_script" | "email_template"
}
```

## Database Schema

- **tasks** - User tasks with title, notes, due date/time, status
- **ai_help_cache** - Cached AI-generated content per task
- **ai_usage** - Token usage tracking per user

All tables have Row Level Security (RLS) enabled - users can only access their own data.

## Useful Commands

```bash
# Start local stack
supabase start

# Stop local stack
supabase stop

# View status
supabase status

# Reset database (re-run migrations)
supabase db reset

# Create new migration
supabase migration new <name>

# Serve functions locally
supabase functions serve

# Deploy to production
supabase db push
supabase functions deploy
```

## Production Deployment

1. Create a project at [supabase.com](https://supabase.com)
2. Link your local project: `supabase link --project-ref <project-id>`
3. Push database schema: `supabase db push`
4. Set production secrets: `supabase secrets set OPENAI_API_KEY=<key>`
5. Deploy functions: `supabase functions deploy`
