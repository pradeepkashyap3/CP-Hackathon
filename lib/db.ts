import Database from "better-sqlite3";
import path from "path";

const DB_PATH = path.join(process.cwd(), "data", "calls.db");

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma("journal_mode = WAL");
    _db.exec(`
      CREATE TABLE IF NOT EXISTS calls (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        original_name TEXT NOT NULL,
        uploaded_at TEXT DEFAULT (datetime('now')),
        duration_estimate TEXT,
        transcript TEXT,
        summary TEXT,
        overall_score REAL DEFAULT 0,
        sentiment TEXT DEFAULT 'Neutral',
        agent_talk_pct REAL DEFAULT 50,
        customer_talk_pct REAL DEFAULT 50,
        communication_clarity REAL DEFAULT 0,
        politeness REAL DEFAULT 0,
        business_knowledge REAL DEFAULT 0,
        problem_handling REAL DEFAULT 0,
        listening_ability REAL DEFAULT 0,
        questions_json TEXT DEFAULT '[]',
        keywords_json TEXT DEFAULT '[]',
        action_items_json TEXT DEFAULT '[]',
        positive_notes_json TEXT DEFAULT '[]',
        negative_notes_json TEXT DEFAULT '[]',
        coaching_tips_json TEXT DEFAULT '[]',
        sentiment_timeline_json TEXT DEFAULT '[]'
      );
    `);

    // Migrate existing tables that lack the new columns
    const cols = _db.pragma("table_info(calls)") as { name: string }[];
    const colNames = cols.map((c) => c.name);
    if (!colNames.includes("coaching_tips_json")) {
      _db.exec("ALTER TABLE calls ADD COLUMN coaching_tips_json TEXT DEFAULT '[]'");
    }
    if (!colNames.includes("sentiment_timeline_json")) {
      _db.exec("ALTER TABLE calls ADD COLUMN sentiment_timeline_json TEXT DEFAULT '[]'");
    }
  }
  return _db;
}

export interface CallRecord {
  id: string;
  filename: string;
  original_name: string;
  uploaded_at: string;
  duration_estimate: string;
  transcript: string;
  summary: string;
  overall_score: number;
  sentiment: string;
  agent_talk_pct: number;
  customer_talk_pct: number;
  communication_clarity: number;
  politeness: number;
  business_knowledge: number;
  problem_handling: number;
  listening_ability: number;
  questions_json: string;
  keywords_json: string;
  action_items_json: string;
  positive_notes_json: string;
  negative_notes_json: string;
  coaching_tips_json: string;
  sentiment_timeline_json: string;
}

export function insertCall(call: CallRecord): void {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO calls (
      id, filename, original_name, duration_estimate, transcript, summary,
      overall_score, sentiment, agent_talk_pct, customer_talk_pct,
      communication_clarity, politeness, business_knowledge,
      problem_handling, listening_ability,
      questions_json, keywords_json, action_items_json,
      positive_notes_json, negative_notes_json,
      coaching_tips_json, sentiment_timeline_json
    ) VALUES (
      @id, @filename, @original_name, @duration_estimate, @transcript, @summary,
      @overall_score, @sentiment, @agent_talk_pct, @customer_talk_pct,
      @communication_clarity, @politeness, @business_knowledge,
      @problem_handling, @listening_ability,
      @questions_json, @keywords_json, @action_items_json,
      @positive_notes_json, @negative_notes_json,
      @coaching_tips_json, @sentiment_timeline_json
    )
  `);
  stmt.run(call);
}

export function getAllCalls(): CallRecord[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM calls ORDER BY uploaded_at DESC")
    .all() as CallRecord[];
}

export function getCallById(id: string): CallRecord | undefined {
  const db = getDb();
  return db
    .prepare("SELECT * FROM calls WHERE id = ?")
    .get(id) as CallRecord | undefined;
}

export function deleteCall(id: string): boolean {
  const db = getDb();
  const result = db.prepare("DELETE FROM calls WHERE id = ?").run(id);
  return result.changes > 0;
}

export function getDashboardStats() {
  const calls = getAllCalls();
  const totalCalls = calls.length;

  if (totalCalls === 0) {
    return {
      totalCalls: 0,
      avgScore: 0,
      avgDuration: "0:00",
      sentimentSplit: { Positive: 0, Neutral: 0, Negative: 0 },
      topKeywords: [] as string[],
      totalActionItems: 0,
    };
  }

  const avgScore =
    calls.reduce((sum, c) => sum + c.overall_score, 0) / totalCalls;

  const sentimentSplit = { Positive: 0, Neutral: 0, Negative: 0 };
  calls.forEach((c) => {
    const s = c.sentiment as keyof typeof sentimentSplit;
    if (s in sentimentSplit) sentimentSplit[s]++;
  });

  const keywordCount: Record<string, number> = {};
  calls.forEach((c) => {
    const kws: string[] = JSON.parse(c.keywords_json || "[]");
    kws.forEach((k) => {
      keywordCount[k] = (keywordCount[k] || 0) + 1;
    });
  });
  const topKeywords = Object.entries(keywordCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([k]) => k);

  let totalActionItems = 0;
  calls.forEach((c) => {
    const items: string[] = JSON.parse(c.action_items_json || "[]");
    totalActionItems += items.length;
  });

  return {
    totalCalls,
    avgScore: Math.round(avgScore * 10) / 10,
    sentimentSplit,
    topKeywords,
    totalActionItems,
  };
}
