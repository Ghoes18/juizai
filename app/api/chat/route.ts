import { NextRequest, NextResponse } from "next/server";
import { openaiService } from "@/lib/openai-service";

/**
 * Chat endpoint for legal assistant
 * Processes chat messages through OpenAI service
 */
type IncomingMessage = {
  autor: "utilizador" | "assistente";
  texto: string;
};

const isIncomingMessage = (value: unknown): value is IncomingMessage => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<IncomingMessage>;
  return (
    (candidate.autor === "utilizador" || candidate.autor === "assistente") &&
    typeof candidate.texto === "string"
  );
};

export async function POST(request: NextRequest) {
  try {
    const { messages, language } = (await request.json()) as {
      messages?: unknown;
      language?: string;
    };

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    if (!messages.every(isIncomingMessage)) {
      return NextResponse.json(
        { error: "Invalid message format" },
        { status: 400 }
      );
    }

    // Convert client messages to OpenAI format
    const userMessages = messages.map((msg: IncomingMessage) => ({
      role: msg.autor === "utilizador" ? "user" as const : "assistant" as const,
      content: msg.texto
    }));

    // Get response using OpenAI service
    const response = await openaiService.getLegalChat(
      userMessages,
      language || "pt"
    );

    return NextResponse.json({
      message: response.message,
      usage: response.usage,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

