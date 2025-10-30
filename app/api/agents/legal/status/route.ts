import { NextRequest, NextResponse } from "next/server";
import { legalJobStore } from "@/lib/jobs/legalJobStore";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || "";
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const job = legalJobStore.get(id);
  if (!job) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({
    id: job.id,
    status: job.status,
    updatedAt: job.updatedAt,
    output: job.outputBuffer,
    error: job.errorMessage,
  });
}


