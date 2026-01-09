# Just Do It (Mobile) — Claude Instructions

## Product
"Just Do It" is a mobile-first reminder + AI execution assistant.
Users add tasks with due dates, get reminders, and can tap “Help me do this” to receive step-by-step guidance (AI later).

## Tech Stack (Phase 1)
- Expo (React Native) + TypeScript
- Minimal dependencies
- Local state only (NO database yet)
- NO auth yet
- NO AI integration yet
- NO push notifications yet (Phase 1 is UI + flow only)

## Phase 1 Goal (Build Now)
Build a clean MVP UI with 3 screens:
1) **Tasks**
2) **Add Task**
3) **Help (stub)**

### 1) Tasks Screen
- Header: **Just Do It**
- Primary action: **Add task**
- Filters (chips/tabs): **All / Pending / Done**
- Task item shows:
  - Title
  - Due date (formatted)
  - Status toggle (done/pending)
  - Button: **Help me do this** → navigates to Help screen for that task
- Empty state when no tasks.

### 2) Add Task Screen (modal or separate screen)
- Inputs:
  - Title (required)
  - Due date (required)
- Buttons:
  - Save
  - Cancel/back
- Validation:
  - Disable Save until both fields are valid.

### 3) Help Screen (stub only)
- Shows task title + due date
- Placeholder section: “AI assist coming soon”
- Provide a static example layout for future AI output:
  - Checklist
  - Steps
  - Call script
  - Email template
(But DO NOT call any AI yet.)

## UX Requirements
- Mobile-first, minimal, clean
- Large tap targets, good spacing
- Avoid over-engineering
- Keep navigation simple (stack navigation)

## Data Model (Local Only)
Use an in-memory store for now:
- Task type:
  - id: string
  - title: string
  - dueDate: string (ISO)
  - status: "pending" | "done"
  - createdAt: string (ISO)

Persisting to device storage is optional; only do it if it’s easy and doesn’t add complexity.

## Coding Rules
- Make small, incremental changes.
- Explain the plan before editing files.
- Prefer built-in React Native components unless a library is truly necessary.
- Do not introduce Supabase, auth, AI, or notification infrastructure in Phase 1.
- Keep components reusable and simple.

## Deliverables
- App runs via `npx expo start` without errors
- Tasks can be added, listed, filtered, toggled done/pending
- “Help me do this” navigates to Help screen (stub)

## After each milestone
- Summarize what changed
- Suggest a commit message (but don’t run git commands unless asked)
