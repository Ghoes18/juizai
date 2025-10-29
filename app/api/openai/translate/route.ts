import { NextRequest, NextResponse } from "next/server";
import { openaiService } from "@/lib/openai-service";

/**
 * Legal text translation endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const { text, from, to } = await request.json();

    if (!text || !from || !to) {
      return NextResponse.json(
        { error: "Text, from, and to parameters are required" },
        { status: 400 }
      );
    }

    const response = await openaiService.translateLegalText(text, from, to);

    return NextResponse.json(response);
  } catch (error) {
    console.error("Translate error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}


