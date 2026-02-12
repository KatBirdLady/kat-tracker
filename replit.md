# KAT Tracker - Kellyanne's Action Tracker

## Overview
A full-stack project management tracking application that helps teams manage projects with RACI matrix assignments, multiple decision gates, multiple leadership support tracking, blocker identification, impact metrics (hours/dollars/AI hours saved), the 1-3-1 framework (1 challenge, 3 solutions, 1 recommendation), risk tracking, dependency management, and project feedback. Designed as a reference/demo for recreating in PowerApps with SharePoint Lists as the data source (MS365 environment).

## Tech Stack
- **Frontend**: React + TypeScript, Vite, Tailwind CSS, Shadcn/ui components, TanStack React Query, Wouter routing
- **Backend**: Express.js (Node.js), TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Validation**: Zod schemas via drizzle-zod

## Project Architecture
```
client/src/
  App.tsx              - Main app with sidebar layout and routing
  pages/
    dashboard.tsx      - Dashboard with metric cards, blockers/decisions counts, summaries
    projects-list.tsx  - Filterable/sortable project table (also used for AI initiatives view)
    project-form.tsx   - Create/edit project form with all fields
    project-detail.tsx - Read-only project detail view with inline CRUD for decisions, support, blockers, feedback
  components/
    app-sidebar.tsx    - Navigation sidebar
    status-badge.tsx   - Status and priority badge components
    theme-toggle.tsx   - Dark/light mode toggle
  lib/
    theme-provider.tsx - Theme context provider
    queryClient.ts     - TanStack Query client config
shared/
  schema.ts           - Drizzle schema, Zod validation, TypeScript types
server/
  index.ts            - Express server entry point
  routes.ts           - API routes (CRUD for projects, decisions, support, blockers, feedback)
  storage.ts          - Database storage layer
  db.ts               - Database connection
  seed.ts             - Seed data (5 projects, 10 feedback, 11 decisions, 10 support, 9 blockers)
```

## Key Features
- RACI Matrix tracking (Responsible, Accountable, Consulted, Informed)
- Multiple Decision Gates per project (unlimited decisions with status, type, maker, deadline, outcome)
- Multiple Leadership Support requests per project (leader, urgency, status, dates, notes)
- Blocker tracking with severity levels (low/medium/high/critical), status (active/mitigated/resolved/escalated), owner, impact, resolution
- Impact metrics: hours saved, dollars saved, AI hours saved
- AI initiative flag with separate AI hours tracking
- 1-3-1 Framework: 1 challenge, 3 solutions, 1 recommendation
- Risk tracking and dependency management
- Project feedback tracking (user feedback, survey, stakeholder, customer, team, executive)
- RAG (Red/Amber/Green) status tracking
- Enterprise PM fields: wizard request, business unit, executive sponsor, strategic pillar, budget, FTE impact
- Project status, priority, category, completion tracking
- Dashboard with aggregate metrics including active blockers and pending decisions counts
- Dark/light theme support
- Search, filter, and sort capabilities
- Power BI-optimized Excel export with multi-sheet workbook (Projects, RACI, Financial, 1-3-1, Risks, Feedback, Decision Gates, Leadership Support, Blockers, Summary)

## API Routes
- GET /api/projects - List all projects
- GET /api/projects/:id - Get single project
- POST /api/projects - Create project (validated with Zod)
- PATCH /api/projects/:id - Update project (validated with partial Zod schema)
- DELETE /api/projects/:id - Delete project
- GET /api/projects/:id/feedback - List feedback for a project
- GET /api/feedback - List all feedback
- POST /api/projects/:id/feedback - Create feedback for a project
- DELETE /api/feedback/:id - Delete feedback
- GET /api/projects/:id/decisions - List decisions for a project
- GET /api/decisions - List all decisions
- POST /api/projects/:id/decisions - Create decision for a project
- PATCH /api/decisions/:id - Update decision
- DELETE /api/decisions/:id - Delete decision
- GET /api/projects/:id/leadership-support - List support for a project
- GET /api/leadership-support - List all leadership support
- POST /api/projects/:id/leadership-support - Create support request
- PATCH /api/leadership-support/:id - Update support request
- DELETE /api/leadership-support/:id - Delete support request
- GET /api/projects/:id/blockers - List blockers for a project
- GET /api/blockers - List all blockers
- POST /api/projects/:id/blockers - Create blocker
- PATCH /api/blockers/:id - Update blocker
- DELETE /api/blockers/:id - Delete blocker

## Database
- PostgreSQL with Drizzle ORM
- Schema pushed via `npx drizzle-kit push`
- Tables: projects, project_feedback, project_decisions, project_leadership_support, project_blockers, users
- Auto-seeds with 5 sample projects, 10 feedback, 11 decisions, 10 support requests, 9 blockers on first run

## Design Decisions
- Old single-decision fields (decisionNeeded, decisionType, decisionDeadline) kept in schema for backward compatibility but replaced in UI with new multi-entry decision gates system
- All new features follow same proven pattern as feedback: separate tables, CRUD operations, inline forms on project detail page
- Decision statuses: pending, approved, rejected, deferred, in_review
- Support statuses: requested, in_progress, received, declined, pending
- Blocker statuses: active, mitigated, resolved, escalated
- Blocker severities: low, medium, high, critical
