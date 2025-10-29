import { NextRequest, NextResponse } from "next/server";
import { openaiService } from "@/lib/openai-service";

/**
 * Legal information search endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const { query, jurisdiction, area, limit } = await request.json();

    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const response = await openaiService.searchLegalInfo(query, {
      jurisdiction,
      area,
      limit,
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("Legal search error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}


