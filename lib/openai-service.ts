/**
 * OpenAI Service
 * Centralized service for all AI operations
 */

import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

function ensureApiKey() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("Missing OPENAI_API_KEY");
  }
}

function getModel(preferred?: string) {
  return preferred || process.env.OPENAI_MODEL || "gpt-5";
}

function assertNoLegacyParams(options?: { temperature?: unknown; top_p?: unknown }) {
  if (!options) return;
  if (options.temperature !== undefined || options.top_p !== undefined) {
    throw new Error(
      "GPT-5 does not support temperature/top_p. Use reasoning.effort, text.verbosity, or max_output_tokens."
    );
  }
}

function formatTranscript(messages: ChatMessage[], system?: string) {
  const parts: string[] = [];
  if (system) parts.push(`System: ${system}`);
  for (const m of messages) {
    const prefix = m.role === "user" ? "User" : m.role === "assistant" ? "Assistant" : "System";
    parts.push(`${prefix}: ${m.content}`);
  }
  parts.push("Assistant:");
  return parts.join("\n\n");
}

export const openaiService = {
  async createChatCompletion(
    messages: ChatMessage[],
    options?: { model?: string; maxTokens?: number; temperature?: never; top_p?: never }
  ) {
    ensureApiKey();
    assertNoLegacyParams(options);
    const model = getModel(options?.model);

    const input = formatTranscript(messages);
    try {
      console.debug("[openaiService.createChatCompletion] Request", {
        model,
        messagesCount: messages.length,
        maxTokens: options?.maxTokens,
      });
    } catch {}
    const response = await client.responses.create({
      model,
      input,
      max_output_tokens: options?.maxTokens,
      text: { verbosity: "medium" },
    });
    try {
      console.debug("[openaiService.createChatCompletion] Response length", response.output_text?.length ?? 0);
    } catch {}
    return { text: response.output_text };
  },

  async getLegalChat(messages: ChatMessage[], language: string = "pt") {
    ensureApiKey();
    const model = getModel();
    const system =
      language === "pt"
        ? "Você é um assistente jurídico especializado no ordenamento jurídico português. Responda de forma precisa e cite fontes quando possível."
        : "You are a legal assistant. Answer precisely and cite sources when possible.";
    const input = formatTranscript(messages, system);
    try {
      console.debug("[openaiService.getLegalChat] Request", { model, language, messagesCount: messages.length });
    } catch {}
    const response = await client.responses.create({
      model,
      input,
      text: { verbosity: "medium" },
    });
    return { text: response.output_text };
  },

  async summarizeText(text: string, language: string = "pt") {
    ensureApiKey();
    const model = getModel("gpt-5-mini");
    const prompt =
      language === "pt"
        ? `Resuma o seguinte texto de forma clara e concisa em português:

${text}`
        : `Summarize the following text clearly and concisely:

${text}`;
    try {
      console.debug("[openaiService.summarizeText] Request", { model, language, textLength: text.length });
    } catch {}
    const response = await client.responses.create({
      model,
      input: prompt,
      text: { verbosity: "low" },
      max_output_tokens: 600,
    });
    return { summary: response.output_text };
  },
};

export type OpenAIService = typeof openaiService;