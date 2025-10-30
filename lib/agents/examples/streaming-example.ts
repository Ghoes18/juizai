/**
 * Example: Using Streaming with the Legal Workflow Agent
 * 
 * This example demonstrates how to use the streaming feature
 * to get real-time output from the agent as it generates responses.
 */

import { runWorkflow } from "../legal-workflow";

async function streamingExample() {
  console.log("=== Streaming Example ===\n");

  const input = `
    Tipo de Peça: Petição Inicial
    Caso: Ação de incumprimento contratual
    Factos: O Réu celebrou contrato de prestação de serviços com o Autor 
    em 01/01/2024 mas não pagou a quantia acordada de €5.000.
    Fontes: Código Civil Português, artigos 405.º e 798.º
  `;

  try {
    const result = await runWorkflow({
      input_as_text: input,
      enableStreaming: true,
      onStreamUpdate: (chunk: string) => {
        // This callback is called for each chunk of text as it's generated
        process.stdout.write(chunk);
      },
    });

    console.log("\n\n=== Stream Completed ===");
    console.log("Final output length:", result.output_text?.length || 0);
    
    if ("stream_completed" in result && result.stream_completed) {
      console.log("✓ Streaming completed successfully");
    }
  } catch (error) {
    console.error("Error during streaming:", error);
  }
}

async function nonStreamingExample() {
  console.log("\n\n=== Non-Streaming Example ===\n");

  const input = `
    Tipo de Peça: Contestação
    Caso: Contestação de ação de responsabilidade civil
    Fontes: Código de Processo Civil, artigo 572.º
  `;

  try {
    const result = await runWorkflow({
      input_as_text: input,
      enableStreaming: false, // Streaming disabled (default)
    });

    console.log("Result received (non-streaming):");
    console.log(result.output_text);
  } catch (error) {
    console.error("Error during execution:", error);
  }
}

async function streamingWithConversationTracking() {
  console.log("\n\n=== Streaming with Conversation Tracking ===\n");

  const conversationId = "conv_" + Date.now();

  // First message
  await runWorkflow({
    input_as_text: "Explica o conceito de responsabilidade civil em Portugal.",
    enableStreaming: true,
    groupId: conversationId, // Link multiple traces together
    onStreamUpdate: (chunk: string) => {
      process.stdout.write(chunk);
    },
  });

  console.log("\n\n--- Second message in same conversation ---\n");

  // Second message in the same conversation
  await runWorkflow({
    input_as_text: "Agora redige uma petição sobre esse tema.",
    enableStreaming: true,
    groupId: conversationId, // Same conversation
    onStreamUpdate: (chunk: string) => {
      process.stdout.write(chunk);
    },
  });

  console.log("\n\nConversation completed. Check traces with group_id:", conversationId);
}

// Run examples
async function main() {
  // Example 1: Basic streaming
  await streamingExample();

  // Example 2: Non-streaming (traditional)
  await nonStreamingExample();

  // Example 3: Streaming with conversation tracking
  await streamingWithConversationTracking();
}

// Uncomment to run
// main().catch(console.error);

export { 
  streamingExample, 
  nonStreamingExample, 
  streamingWithConversationTracking,
  main 
};

