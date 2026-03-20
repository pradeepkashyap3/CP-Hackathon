import { NextResponse } from "next/server";
import { getAllCalls, getDashboardStats } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const calls = getAllCalls();
    const stats = getDashboardStats();
    return NextResponse.json({ calls, stats });
  } catch (error: unknown) {
    console.error("Error fetching calls:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch calls";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
