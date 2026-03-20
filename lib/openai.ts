import OpenAI from "openai";
import fs from "fs";
import { SALES_QUESTIONS } from "./questions";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function transcribeAudio(filePath: string): Promise<string> {
  const file = fs.createReadStream(filePath);
  const response = await openai.audio.transcriptions.create({
    model: "whisper-1",
    file,
    response_format: "text",
  });
  return response as unknown as string;
}

export interface CallAnalysis {
  summary: string;
  overall_score: number;
  sentiment: "Positive" | "Neutral" | "Negative";
  agent_talk_pct: number;
  customer_talk_pct: number;
  communication_clarity: number;
  politeness: number;
  business_knowledge: number;
  problem_handling: number;
  listening_ability: number;
  questions_asked: { id: string; question: string; asked: boolean }[];
  top_keywords: string[];
  action_items: string[];
  positive_observations: string[];
  negative_observations: string[];
  duration_estimate: string;
  coaching_tips: string[];
  sentiment_timeline: { segment: string; sentiment: string; note: string }[];
}

export async function analyzeTranscript(
  transcript: string
): Promise<CallAnalysis> {
  const questionsListText = SALES_QUESTIONS.map(
    (q) => `  "${q.id}": "${q.question}"`
  ).join("\n");

  const prompt = `You are an expert sales call analyst for a kitchen cabinet company. Analyze the following sales call transcript and provide a comprehensive evaluation.

TRANSCRIPT:
"""
${transcript}
"""

SALES DISCOVERY QUESTIONS TO CHECK (determine if each was asked or addressed during the call):
${questionsListText}

Respond with a JSON object containing exactly these fields:
{
  "summary": "2-3 sentence summary of the call's purpose, main topics, and outcome",
  "overall_score": <number 0-10, overall call quality score>,
  "sentiment": "<Positive|Neutral|Negative> - overall customer sentiment",
  "agent_talk_pct": <number 0-100, estimated percentage of time the agent spoke>,
  "customer_talk_pct": <number 0-100, estimated percentage of time the customer spoke>,
  "duration_estimate": "<estimated call duration like '12 minutes'>",
  "communication_clarity": <number 1-10>,
  "politeness": <number 1-10>,
  "business_knowledge": <number 1-10>,
  "problem_handling": <number 1-10>,
  "listening_ability": <number 1-10>,
  "questions_asked": [
    {"id": "Q1", "question": "Are you remodeling the entire kitchen or just replacing cabinets?", "asked": true/false},
    ... (all 15 questions)
  ],
  "top_keywords": ["keyword1", "keyword2", ...] (5-8 most discussed topics),
  "action_items": ["action item 1", "action item 2", ...] (follow-up commitments and next steps),
  "positive_observations": ["observation 1", ...] (3-5 positive things about agent performance),
  "negative_observations": ["observation 1", ...] (2-4 areas for improvement),
  "coaching_tips": ["tip 1", "tip 2", ...] (3-5 specific, actionable coaching recommendations for the agent to improve future calls),
  "sentiment_timeline": [
    {"segment": "Opening", "sentiment": "Positive/Neutral/Negative", "note": "brief description of tone"},
    {"segment": "Discovery", "sentiment": "...", "note": "..."},
    {"segment": "Discussion", "sentiment": "...", "note": "..."},
    {"segment": "Closing", "sentiment": "...", "note": "..."}
  ]
}

Important:
- agent_talk_pct + customer_talk_pct should equal 100
- Be fair and balanced in scoring
- Extract concrete, actionable follow-up items
- Keywords should be specific topics discussed (e.g., "budget", "cabinet style", "delivery timeline")
- coaching_tips should be specific and actionable, like "Ask about timeline expectations early in the call" not generic advice
- sentiment_timeline should track how the customer's emotional tone shifted through 3-5 segments of the call`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    response_format: { type: "json_object" },
    temperature: 0.3,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from GPT analysis");
  }

  return JSON.parse(content) as CallAnalysis;
}
