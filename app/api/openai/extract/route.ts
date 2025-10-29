import { NextRequest, NextResponse } from "next/server";
import { openaiService } from "@/lib/openai-service";

/**
 * Information extraction endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const { text, fields, language = "pt" } = await request.json();

    if (!text || !fields || !Array.isArray(fields)) {
      return NextResponse.json(
        { error: "Text and fields array are required" },
        { status: 400 }
      );
    }

    const response = await openaiService.extractInfo(text, fields, language);

    return NextResponse.json(response);
  } catch (error) {
    console.error("Extract error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}


