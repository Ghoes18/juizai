import { NextRequest, NextResponse } from "next/server";
import { openaiService } from "@/lib/openai-service";

/**
 * Legal chat assistance endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const { messages, language = "pt" } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    const response = await openaiService.getLegalChat(messages, language);

    return NextResponse.json(response);
  } catch (error) {
    console.error("Legal chat error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}


