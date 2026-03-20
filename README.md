# Sales Call Intelligence

AI-powered sales call analysis dashboard built for the CP Prompt-X Hackathon. Upload audio recordings of sales calls and get instant AI-generated insights including transcription, sentiment analysis, agent performance scoring, discovery question coverage, and follow-up action items.

## Tech Stack

- **Next.js 14** (App Router) — full-stack React framework
- **Tailwind CSS** — utility-first styling
- **OpenAI Whisper** — audio transcription
- **OpenAI GPT-4o-mini** — structured call analysis
- **SQLite** (better-sqlite3) — lightweight persistent storage

## Getting Started

```bash
# Install dependencies
npm install

# Set your OpenAI API key in .env.local
echo "OPENAI_API_KEY=sk-..." > .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

## Application Workflow

1. **Upload Audio** — Drag-and-drop or select an audio file (MP3, WAV, M4A, WebM)
2. **Transcribe** — OpenAI Whisper converts audio to text
3. **AI Analyze** — GPT-4o-mini evaluates the transcript across multiple dimensions
4. **Generate Insights** — Scores, sentiment, keywords, action items, and observations are extracted
5. **Dashboard** — View aggregate stats and drill into individual call details

## Features

### Core
- **Main Dashboard** — Total calls, average score, sentiment distribution, top keywords, and call list with search and sentiment filter
- **Individual Call View** — Summary, talk time split, 5-dimension performance scoring, discovery question checklist, keyword tags, action items, positive/negative AI observations, full transcript, and audio playback
- **Upload Flow** — Drag-and-drop with real-time processing status

### Differentiating Features
- **AI Coaching Recommendations** — GPT generates specific, actionable coaching tips for each call (e.g., "Ask about timeline expectations early in the call") to help managers provide targeted feedback
- **Sentiment Timeline** — Tracks how the customer's emotional tone shifts across call segments (Opening → Discovery → Discussion → Closing), revealing where conversations go off track
- **Circular Score Gauge with Letter Grades** — Visual SVG ring displaying the overall score with an academic-style grade (A+ through F) for instant quality assessment
- **SVG Donut Chart** — Dashboard sentiment distribution rendered as an interactive donut chart with percentage breakdowns
- **Search & Filter** — Search calls by filename or summary content, filter by sentiment category
- **Delete Call Management** — Remove calls from both the dashboard and detail views, with audio file cleanup

## Project Structure

```
lib/
  db.ts          — SQLite database schema and queries
  openai.ts      — Whisper transcription + GPT analysis prompt
  questions.ts   — Sales discovery question library (Q1–Q15)
app/
  page.tsx       — Main dashboard
  upload/        — Upload page
  calls/[id]/    — Individual call detail page
  api/           — REST endpoints (upload, calls, calls/[id])
components/      — Reusable UI components
```
