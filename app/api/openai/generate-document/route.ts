import { NextRequest, NextResponse } from "next/server";
import { openaiService } from "@/lib/openai-service";

/**
 * Generate legal document endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const options = await request.json();

    const response = await openaiService.generateLegalDocument(options);

    return NextResponse.json(response);
  } catch (error) {
    console.error("Generate document error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}


