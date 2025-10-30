import { NextRequest, NextResponse } from "next/server";
import { OpenAI } from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const ENHANCE_PROMPT_SYSTEM = `Você é um especialista em melhorar prompts para assistentes jurídicos. 
Sua função é aprimorar prompts de utilizadores para torná-los mais claros, específicos e eficazes.

Quando receber um prompt:
1. Mantenha a intenção original do utilizador
2. Adicione contexto jurídico relevante quando apropriado
3. Torne o prompt mais específico e detalhado
4. Sugira elementos importantes que possam estar faltando (factos, datas, partes envolvidas, etc.)
5. Use terminologia jurídica adequada
6. Mantenha o tom profissional português

Retorne APENAS o prompt melhorado, sem explicações adicionais.`;

export async function POST(request: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing OPENAI_API_KEY" }, { status: 500 });
  }

  try {
    const { prompt } = (await request.json()) as { prompt?: string };

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const response = await client.responses.create({
      model: "gpt-5-mini",
      input: prompt,
      instructions: `${ENHANCE_PROMPT_SYSTEM}\n\nEnhance the prompt to be more specific and detailed.`,
    });

    // The Responses API returns text in response.output_text
    const enhancedText = response.output_text || prompt;

    return NextResponse.json({ enhancedPrompt: enhancedText });
  } catch (error) {
    console.error("Enhance prompt error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}