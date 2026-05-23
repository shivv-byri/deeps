# Deepu Placement Command Center

A production-ready React + TypeScript productivity tracker for Deepu's 90-day placement preparation plan.

## Run

```bash
npm install
npm run dev
```

The app reads `public/placement_prep_tracker_database_v2_24may_start.xlsx` on first load and stores progress locally in IndexedDB. Day 1 is fixed to Sunday, 24 May 2026.

## Local-First Deployment

This app is local-first. Progress is stored in the browser. Since it is built for personal use, no backend is required for the first version. Use Export Backup regularly. Add Supabase/Firebase later only if login, cloud sync, or multi-device access is needed.

Do not put private API keys, LLM keys, or other secrets into frontend code or browser-stored notes. Deploying as a static React app is enough for one-user use.

## Features

- Today dashboard with dynamic greeting, plan day, progress, task timers, notes, blockers, proof links, deliverables, LeetCode, and pending carryover.
- DSA tracker with 4 questions per day, 3 required plus 1 optional, source platform, pattern, subpattern, time, confidence, and notes.
- System Design tracker using the accelerated 1.5x plan with notes, diagram link, tradeoff output, confidence, and status.
- Projects dashboard for GitHub, deployment, demo, resume bullets, status, and feature checklist tracking.
- Analytics dashboard using Recharts for completion, study time, track time, planned vs actual, weekly progress, DSA charts, heatmap, streaks, and weak areas.
- 90-day roadmap with clickable day detail views.
- Settings with user name, target hours, start date, theme, references, JSON export/import, and reset.
- Sticky notes for today, tomorrow, specific days, and global reminders with pin, priority, done state, tags, and local persistence.
- Fully responsive app shell with desktop sidebar, mobile bottom navigation, theme toggle, and minimal premium dashboard styling.

## Data Model

Core TypeScript models live in `src/types`: `UserSettings`, `CalendarDay`, `Task`, `DSAProblem`, `AgenticAISession`, `Project`, `TimeLog`, `ProgressStats`, and `ReferenceResource`.

Workbook parsing lives in `src/data/excelLoader.ts`. It normalizes Excel dates and maps sheets such as `config`, `calendar_days`, `tasks_db`, `dsa_problems`, `system_design_plan`, `agentic_ai_sessions`, `projects`, and `references` into the app model. Date correction/migration lives in `src/data/normalizePlan.ts`; replace the workbook in both the project root and `public/` when updating seed data.

IndexedDB persistence lives in `src/lib/db.ts`, `src/lib/storage.ts`, and `src/hooks/useAppData.tsx`, including tasks, timers, settings, projects, DSA rows, System Design rows, Agentic AI sessions, references, and sticky notes. The storage facade is intentionally separate from UI code so it can later be replaced with Supabase/Postgres APIs.

## Screenshots

Add screenshots here after running locally:

- Today dashboard
- DSA tracker
- Analytics dashboard
- Roadmap view

## Future Backend Migration Plan

- Move workbook import into a backend ingestion job.
- Replace Dexie repositories with API client methods while preserving the current TypeScript interfaces.
- Add authenticated user accounts and server-side progress snapshots.
- Store time logs, notes, proof links, and project metadata in a relational database.
- Add CSV/PDF exports and optional GitHub/LeetCode integrations.
