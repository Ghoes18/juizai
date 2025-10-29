import { NextRequest, NextResponse } from "next/server";
import { openaiService } from "@/lib/openai-service";

/**
 * Text summarization endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const { text, language = "pt" } = await request.json();

    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    const response = await openaiService.summarizeText(text, language);

    return NextResponse.json(response);
  } catch (error) {
    console.error("Summarize error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
