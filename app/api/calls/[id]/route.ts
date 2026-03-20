import { NextRequest, NextResponse } from "next/server";
import { getCallById, deleteCall } from "@/lib/db";
import { unlink } from "fs/promises";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const call = getCallById(params.id);
    if (!call) {
      return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }
    return NextResponse.json(call);
  } catch (error: unknown) {
    console.error("Error fetching call:", error);
    const message = error instanceof Error ? error.message : "Failed to fetch call";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const call = getCallById(params.id);
    if (!call) {
      return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }

    // Delete audio file
    try {
      const filePath = path.join(process.cwd(), "public", "uploads", call.filename);
      await unlink(filePath);
    } catch {
      // File may already be gone
    }

    deleteCall(params.id);
    return NextResponse.json({ message: "Call deleted successfully" });
  } catch (error: unknown) {
    console.error("Error deleting call:", error);
    const message = error instanceof Error ? error.message : "Failed to delete call";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
