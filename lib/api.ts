/**
 * Client-side API utilities
 * Functions to interact with the Next.js API routes
 */

import { openaiClient } from "./openai-client";

type ChatMessage = {
  id: string;
  autor: "utilizador" | "assistente";
  texto: string;
  criadoEm: string;
};

type GenerateDocumentParams = {
  tipo: string;
  area?: string;
  tribunal?: string;
  partes?: string;
  pedido?: string;
  factos: string;
  language?: "pt" | "en";
};

/**
 * Generate a legal document
 * Uses the new OpenAI service
 */
export async function generateDocument(params: GenerateDocumentParams) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to generate document");
  }

  return response.json();
}

/**
 * Send a chat message to the legal assistant
 * Uses the new OpenAI service
 */
export async function sendChatMessage(
  messages: ChatMessage[],
  userId?: string,
  language?: "pt" | "en"
) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages, userId, language }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to get chat response");
  }

  return response.json();
}

/**
 * Direct OpenAI proxy call (for custom use cases)
 * @deprecated Use openaiClient methods instead
 */
export async function callOpenAI(payload: Record<string, unknown>) {
  const response = await fetch("/api/openai/proxy", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "OpenAI API error");
  }

  return response.json();
}

/**
 * OpenAI Client - use this for all AI operations
 * Provides access to all OpenAI service features
 */
export { openaiClient };

/**
 * Export OpenAI types for use in components
 */
export type { ChatMessage as OpenAIChatMessage } from "./openai-client";
export type { DocumentGenerationOptions } from "./openai-client";

