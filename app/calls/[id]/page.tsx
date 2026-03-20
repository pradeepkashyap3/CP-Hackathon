"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import SentimentBadge from "@/components/SentimentBadge";
import ScoreBar from "@/components/ScoreBar";
import ScoreGauge from "@/components/ScoreGauge";

interface QuestionItem {
  id: string;
  question: string;
  asked: boolean;
}

interface SentimentSegment {
  segment: string;
  sentiment: string;
  note: string;
}

interface CallDetail {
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

export default function CallDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [call, setCall] = useState<CallDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showTranscript, setShowTranscript] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch(`/api/calls/${params.id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Call not found");
        return r.json();
      })
      .then(setCall)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  async function handleDelete() {
    if (!call || !confirm(`Delete "${call.original_name}"? This cannot be undone.`)) return;
    setDeleting(true);
    const res = await fetch(`/api/calls/${call.id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/");
    } else {
      setDeleting(false);
      alert("Failed to delete call");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (error || !call) {
    return (
      <div className="text-center mt-20">
        <p className="text-red-500 text-lg">{error || "Call not found"}</p>
        <Link href="/" className="text-blue-600 hover:text-blue-800 mt-4 inline-block">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  const questions: QuestionItem[] = JSON.parse(call.questions_json || "[]");
  const keywords: string[] = JSON.parse(call.keywords_json || "[]");
  const actionItems: string[] = JSON.parse(call.action_items_json || "[]");
  const positiveNotes: string[] = JSON.parse(call.positive_notes_json || "[]");
  const negativeNotes: string[] = JSON.parse(call.negative_notes_json || "[]");
  const coachingTips: string[] = JSON.parse(call.coaching_tips_json || "[]");
  const sentimentTimeline: SentimentSegment[] = JSON.parse(call.sentiment_timeline_json || "[]");
  const questionsAsked = questions.filter((q) => q.asked).length;

  const sentimentColors: Record<string, string> = {
    Positive: "bg-green-500",
    Neutral: "bg-amber-500",
    Negative: "bg-red-500",
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Link href="/" className="hover:text-blue-600 transition-colors">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-600">{call.original_name}</span>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-sm text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1.5 disabled:opacity-50"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>

      {/* Header with Score Gauge */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <div className="flex items-center justify-between flex-wrap gap-6">
          <div className="flex-1">
            <h1 className="text-xl font-bold text-slate-900">{call.original_name}</h1>
            <p className="text-sm text-slate-400 mt-1">
              Uploaded {new Date(call.uploaded_at).toLocaleString()} &middot; {call.duration_estimate}
            </p>
            <div className="mt-3">
              <SentimentBadge sentiment={call.sentiment} size="md" />
            </div>
          </div>
          <ScoreGauge score={call.overall_score} label="Overall Call Quality" />
        </div>
      </div>

      {/* Summary + Audio Player */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Call Summary
          </h2>
          <p className="text-slate-700 leading-relaxed">{call.summary}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
            Recording Player
          </h2>
          <audio controls className="w-full mt-2" preload="metadata">
            <source src={`/uploads/${call.filename}`} />
          </audio>
          <div className="mt-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Talk Time Analysis</h3>
            <div className="flex h-7 rounded-full overflow-hidden">
              <div
                className="bg-blue-500 flex items-center justify-center text-xs text-white font-medium"
                style={{ width: `${call.agent_talk_pct}%` }}
              >
                {call.agent_talk_pct > 15 && `Agent ${call.agent_talk_pct}%`}
              </div>
              <div
                className="bg-emerald-500 flex items-center justify-center text-xs text-white font-medium"
                style={{ width: `${call.customer_talk_pct}%` }}
              >
                {call.customer_talk_pct > 15 && `Customer ${call.customer_talk_pct}%`}
              </div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-blue-500 rounded-full" /> Agent: {call.agent_talk_pct}%
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full" /> Customer: {call.customer_talk_pct}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sentiment Timeline */}
      {sentimentTimeline.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            Sentiment Timeline
          </h2>
          <div className="flex items-stretch gap-0">
            {sentimentTimeline.map((seg, i) => (
              <div key={i} className="flex-1 relative">
                <div className="flex flex-col items-center">
                  <div className={`w-4 h-4 rounded-full ${sentimentColors[seg.sentiment] || "bg-slate-400"} z-10`} />
                  {i < sentimentTimeline.length - 1 && (
                    <div className="absolute top-2 left-1/2 w-full h-0.5 bg-slate-200" />
                  )}
                </div>
                <div className="mt-3 text-center px-2">
                  <p className="text-xs font-semibold text-slate-700">{seg.segment}</p>
                  <SentimentBadge sentiment={seg.sentiment} size="sm" />
                  <p className="text-xs text-slate-400 mt-1 leading-tight">{seg.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance Scores */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          Agent Performance Scoring
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
          <ScoreBar label="Communication Clarity" score={call.communication_clarity} />
          <ScoreBar label="Politeness" score={call.politeness} />
          <ScoreBar label="Business Knowledge" score={call.business_knowledge} />
          <ScoreBar label="Problem Handling" score={call.problem_handling} />
          <ScoreBar label="Listening Ability" score={call.listening_ability} />
        </div>
      </div>

      {/* Coaching Tips */}
      {coachingTips.length > 0 && (
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border border-indigo-100 p-6 mb-6">
          <h2 className="text-sm font-semibold text-indigo-600 uppercase tracking-wide mb-4 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
            AI Coaching Recommendations
          </h2>
          <div className="space-y-3">
            {coachingTips.map((tip, i) => (
              <div key={i} className="flex items-start gap-3 bg-white/70 rounded-lg p-3">
                <span className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <p className="text-sm text-slate-700 leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Questionnaire + Keywords + Action Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Business Questionnaire Coverage</h2>
            <span className="text-sm font-bold text-slate-700">{questionsAsked}/{questions.length} asked</span>
          </div>
          <div className="mb-3">
            <div className="flex h-2 rounded-full overflow-hidden bg-slate-100">
              <div className="bg-green-500 rounded-full" style={{ width: `${(questionsAsked / Math.max(questions.length, 1)) * 100}%` }} />
            </div>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {questions.map((q) => (
              <div key={q.id} className="flex items-start gap-3 py-1.5">
                <span className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                  q.asked ? "bg-green-100 text-green-600" : "bg-red-100 text-red-500"
                }`}>
                  {q.asked ? "✓" : "✗"}
                </span>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-slate-400">{q.id}</span>
                  <p className="text-sm text-slate-700">{q.question}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Top Keywords Discussed</h2>
            <div className="flex flex-wrap gap-2">
              {keywords.map((kw) => (
                <span key={kw} className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-blue-100">
                  {kw}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Follow-Up Action Items</h2>
            <div className="space-y-2">
              {actionItems.map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                  <p className="text-sm text-slate-700">{item}</p>
                </div>
              ))}
              {actionItems.length === 0 && (
                <p className="text-sm text-slate-400">No action items identified</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* AI Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="text-sm font-semibold text-green-600 uppercase tracking-wide mb-3 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Positive Observations
          </h2>
          <ul className="space-y-2">
            {positiveNotes.map((note, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="text-green-500 mt-0.5">•</span>
                {note}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-slate-800 rounded-xl p-6 text-slate-200">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.834-1.732-.834-2.5 0L4.27 16.5c-.77.833.192 2.5 1.732 2.5z" /></svg>
            Areas for Improvement
          </h2>
          <ul className="space-y-2">
            {negativeNotes.map((note, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="text-red-400 mt-0.5">•</span>
                {note}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Transcript Toggle */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
        <button
          onClick={() => setShowTranscript(!showTranscript)}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
        >
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" /></svg>
            Full Transcript
          </h2>
          <svg
            className={`w-5 h-5 text-slate-400 transition-transform ${showTranscript ? "rotate-180" : ""}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {showTranscript && (
          <div className="px-6 pb-6 border-t border-slate-100">
            <pre className="mt-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed font-sans max-h-96 overflow-y-auto">
              {call.transcript}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
