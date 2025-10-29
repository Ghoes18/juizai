import { NextRequest, NextResponse } from "next/server";
import { openaiService } from "@/lib/openai-service";

/**
 * Legal compliance check endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const { document, requirements, language = "pt" } = await request.json();

    if (!document || !requirements) {
      return NextResponse.json(
        { error: "Document and requirements are required" },
        { status: 400 }
      );
    }

    const response = await openaiService.checkCompliance(
      document,
      requirements,
      language
    );

    return NextResponse.json(response);
  } catch (error) {
    console.error("Compliance check error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}


