import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { transcribeAudio, analyzeTranscript } from "@/lib/openai";
import { insertCall } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("audio") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 });
    }

    const id = uuidv4();
    const ext = path.extname(file.name) || ".wav";
    const filename = `${id}${ext}`;

    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const filePath = path.join(uploadsDir, filename);
    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    const transcript = await transcribeAudio(filePath);

    const analysis = await analyzeTranscript(transcript);

    insertCall({
      id,
      filename,
      original_name: file.name,
      uploaded_at: new Date().toISOString(),
      duration_estimate: analysis.duration_estimate || "Unknown",
      transcript,
      summary: analysis.summary,
      overall_score: analysis.overall_score,
      sentiment: analysis.sentiment,
      agent_talk_pct: analysis.agent_talk_pct,
      customer_talk_pct: analysis.customer_talk_pct,
      communication_clarity: analysis.communication_clarity,
      politeness: analysis.politeness,
      business_knowledge: analysis.business_knowledge,
      problem_handling: analysis.problem_handling,
      listening_ability: analysis.listening_ability,
      questions_json: JSON.stringify(analysis.questions_asked),
      keywords_json: JSON.stringify(analysis.top_keywords),
      action_items_json: JSON.stringify(analysis.action_items),
      positive_notes_json: JSON.stringify(analysis.positive_observations),
      negative_notes_json: JSON.stringify(analysis.negative_observations),
      coaching_tips_json: JSON.stringify(analysis.coaching_tips || []),
      sentiment_timeline_json: JSON.stringify(analysis.sentiment_timeline || []),
    });

    return NextResponse.json({ id, message: "Call analyzed successfully" });
  } catch (error: unknown) {
    console.error("Upload error:", error);
    const message = error instanceof Error ? error.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
