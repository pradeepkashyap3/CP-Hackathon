## Phase 1:  build plan from claude

Hi
Today in our company we have Hackathon 
where they have given a task i need to build application by using any technology
i have to use cursor editor that i have already in my system

Now want i want from you 
please analysis my problem (task) which they have given create a plan
,techonology which is easy fast and can be completed in 2 or 3 hours 
after checking the requirement you can decide 

Provide me plan and everything ,that i can given to my cursor editor 
so the cussor editor can build

"The Problem We're Solving"
Sales teams conduct hundreds of customer calls every week — yet most organizations have little to no visibility into how those conversations actually unfold. Critical questions go unanswered:"
"

##Rule

So above is main requriement i have attached some scrreshorts for more about the requirement 
please check

Please think application should be workable so while creating plan /promot pleas take care the my cursor 
editor can do and agent can finish in 2 hours max 
it something is time taking we can ingore those feature but whatever we build should be workable

I have attached SS too


# Prompt Log (using cursor)- Sales Call Intelligence

**Project:** Sales Call Intelligence - AI-Powered Call Analyzer
**Hackathon:** CP Prompt-X — The AI Vibe Coding Hackathon
**Date:** March 20, 2026
**AI Tool:** Cursor Editor with Claude (Agent Mode)
**Tech Stack:** Next.js 14, TypeScript, Tailwind CSS, OpenAI (Whisper + GPT-4o-mini), SQLite

---

## Phase 1.1: Problem Analysis & Planning

### Prompt 1 — Initial Analysis
**Goal:** Understand the  requirements and choose the right technology stack.

**Prompt Summary:**
> Provided the full hackathon brief (problem statement, objectives, required features, evaluation criteria, deliverables checklist) along with reference screenshots of the expected dashboard layout. Asked the AI to analyze the requirements, select a fast and practical tech stack, and produce a detailed implementation plan completable within 2-3 hours.

**AI Strategy:**
- Analyzed the environment (Node.js 20, no Python pip, no ffmpeg) to determine viable stacks
- Chose Next.js 14 (App Router) for full-stack in one project — both frontend and API routes
- Selected OpenAI Whisper API for transcription (no ffmpeg dependency needed)
- Selected GPT-4o-mini for analysis (fast, cheap, structured JSON output)
- Chose SQLite via `better-sqlite3` for zero-config persistence
- Produced a full plan with file structure, database schema, implementation order, and prioritization decisions

**Key Decision:** Used a single GPT call with `response_format: { type: "json_object" }` to extract ALL analysis dimensions at once (sentiment, scores, questions, keywords, action items) — this avoids multiple API calls and keeps the prototype fast.

---

## Phase 2: Scaffolding & Infrastructure

### Prompt 2 — Project Setup
**Goal:** Scaffold the Next.js application with all dependencies.

**Actions Taken:**
1. `npx create-next-app@14` with TypeScript, Tailwind CSS, App Router
2. Installed `openai`, `better-sqlite3`, `uuid` packages
3. Created `.env.local` with the OpenAI API key
4. Set up directory structure: `lib/`, `components/`, `public/uploads/`, `data/`

**Context Management:** The AI checked system capabilities first (Python availability, ffmpeg, Node version) before selecting the stack — avoiding dead-end dependencies.

---

## Phase 3: Core Backend — Database & AI Integration

### Prompt 3 — Database Layer (`lib/db.ts`)
**Goal:** Create SQLite schema and query helpers.

**Prompt Strategy:** Provided the exact schema from the plan. The AI created:
- Auto-initializing database with WAL mode for performance
- Single `calls` table with all analysis fields stored as JSON columns for flexibility
- Query functions: `insertCall`, `getAllCalls`, `getCallById`, `getDashboardStats`
- Dashboard aggregation logic (sentiment counts, keyword frequency, average scores)

### Prompt 4 — OpenAI Integration (`lib/openai.ts`)
**Goal:** Build the Whisper transcription and GPT analysis pipeline.

**Key Prompt Engineering Decisions:**
- **Whisper call:** Simple `audio/transcriptions` endpoint, plain text output
- **GPT analysis prompt:** Single comprehensive prompt that extracts 15+ dimensions in one API call:
  - Call summary, overall score, sentiment classification
  - Talk time split estimation (agent vs customer percentage)
  - 5 performance dimension scores (Communication Clarity, Politeness, Business Knowledge, Problem Handling, Listening Ability)
  - Sales discovery question coverage (Q1-Q15 boolean checklist)
  - Top keywords, action items, positive/negative observations
- **Temperature 0.3** for consistent, reproducible analysis
- **JSON response format** ensures parseable structured output every time

### Prompt 5 — Sales Question Library (`lib/questions.ts`)
**Goal:** Define the 15 sales discovery questions from the hackathon brief.

Simple data file with Q1-Q15 — the questions the GPT prompt checks against during analysis.

---

## Phase 4: API Routes

### Prompt 6 — Upload Pipeline (`/api/upload`)
**Goal:** Handle the full upload-to-analysis flow in a single API call.

**Flow:** File upload → Save to disk → Whisper transcription → GPT analysis → SQLite insert → Return call ID

**Design Decision:** Synchronous pipeline (upload waits for completion) rather than background processing — simpler for a hackathon prototype, and the 30-60 second wait is acceptable with a good loading UI.

### Prompt 7 — Data Retrieval (`/api/calls`, `/api/calls/[id]`)
**Goal:** REST endpoints for dashboard and detail pages.

- `GET /api/calls` returns all calls + aggregated dashboard statistics
- `GET /api/calls/[id]` returns a single call with all analysis data

---

## Phase 5: Frontend — Pages & Components

### Prompt 8 — Layout & Navigation
**Goal:** Professional sidebar layout with consistent styling.

Created a dark sidebar with navigation links (Dashboard, Upload Call), branding, and a content area. Used Tailwind's slate color palette for a clean, professional look.

### Prompt 9 — Dashboard Page
**Goal:** Build the main dashboard matching the hackathon requirements.

**Components:**
- Stat cards: Total Calls, Average Score, Total Action Items
- Sentiment distribution with progress bars
- Top Keywords tag cloud
- Calls table with sentiment badges, scores, and links to detail views
- Empty state with clear CTA for first upload

### Prompt 10 — Upload Page
**Goal:** Drag-and-drop file upload with processing feedback.

**UX Decisions:**
- Drag-and-drop zone with click-to-browse fallback
- Real-time status updates (uploading → transcribing → analyzing → done)
- Automatic redirect to call detail page after successful analysis
- Error state with retry button

### Prompt 11 — Call Detail Page
**Goal:** Individual call analysis view with all required sections.

**Sections Built:**
1. Header with filename, timestamp, sentiment badge, overall score
2. Call summary + audio player with talk time analysis bar
3. Agent performance scoring (5 dimensions as progress bars)
4. Business questionnaire coverage (Q1-Q15 checklist with ✓/✗)
5. Top keywords as tag pills
6. Follow-up action items list
7. Positive observations (white card) + Areas for improvement (dark card)
8. Collapsible full transcript

---

## Phase 6: Enhancement & Differentiation

### Prompt 12 — UI Polish & New Features
**Goal:** Add differentiating features beyond the basic requirements.

**New Features Added:**
- AI Coaching Recommendations — GPT generates specific coaching tips per call
- Circular score gauge — visual SVG ring for overall score display
- Letter grade system (A+/A/B/C/D/F) for quick visual assessment
- Sentiment timeline — emotional shifts tracked across call segments
- SVG donut chart for sentiment distribution on dashboard
- Delete call functionality
- Search and filter on dashboard
- Enhanced visual design with gradient stat cards

---

## AI Utilization Strategy Summary

| Aspect | Approach |
|--------|----------|
| **Architecture** | AI analyzed system constraints (no pip, no ffmpeg) to select optimal stack |
| **Prompt Design** | Single comprehensive GPT prompt extracts 15+ analysis dimensions in one call |
| **Iteration** | Build → Test → Fix cycle with immediate build verification after each change |
| **Code Quality** | TypeScript throughout, proper error handling, clean component architecture |
| **Context Management** | Plan-first approach — detailed plan before any code generation |
| **Efficiency** | Parallel file creation, batch operations, minimal back-and-forth |

## Key Technical Decisions

1. **Single GPT call for all analysis** — Instead of multiple specialized prompts, one comprehensive prompt with JSON schema extracts everything. This is faster, cheaper, and simpler.
2. **SQLite over PostgreSQL** — Zero setup, embedded in the app, perfect for a hackathon prototype.
3. **Server-side rendering for data pages** — API routes serve data, client components handle interactivity.
4. **No authentication** — Skipped for time; the prototype focuses on the core analysis workflow.
5. **HTML5 audio player** — Simple but effective; no need for custom waveform visualization.
