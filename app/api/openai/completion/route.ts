import { NextRequest, NextResponse } from "next/server";
import { openaiService } from "@/lib/openai-service";

/**
 * OpenAI Chat Completion endpoint
 * Generic endpoint for chat completions
 */
export async function POST(request: NextRequest) {
  try {
    const { messages, model, temperature, maxTokens } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    const response = await openaiService.createChatCompletion(
      messages,
      {
        model,
        temperature,
        maxTokens,
      }
    );

    return NextResponse.json(response);
  } catch (error) {
    console.error("OpenAI Completion error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}


