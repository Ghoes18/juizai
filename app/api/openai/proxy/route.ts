import { NextRequest, NextResponse } from "next/server";

/**
 * Proxy route for OpenAI API calls
 * This keeps the API key secure on the server side
 */
export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: "OpenAI API key not configured" },
        { status: 500 }
      );
    }

    // Get the request body from the client
    const body = await request.json();
    try {
      console.debug("[openai/proxy] Forwarding body summary", {
        hasInput: typeof body?.input === "string",
        hasMessages: Array.isArray(body?.messages),
        model: body?.model,
        stream: body?.stream,
      });
    } catch {}

    // Forward the request to OpenAI (Responses API)
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    // Get the response from OpenAI
    const data = await response.json();
    try {
      console.debug("[openai/proxy] Upstream status", response.status);
    } catch {}

    // Return the response to the client
    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || "OpenAI API error" },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Optional: Add rate limiting headers
export async function GET() {
  return NextResponse.json(
    { 
      message: "OpenAI Proxy endpoint", 
      method: "POST",
      usage: "Send POST requests with OpenAI chat completion payload"
    }
  );
}



