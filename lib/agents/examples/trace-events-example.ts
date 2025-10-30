/**
 * Example: Using Trace Events for Frontend Display
 * 
 * This example demonstrates how to capture and display trace events
 * in real-time on the frontend, showing users exactly what's happening
 * during agent execution.
 */

import { runWorkflow, type TraceEvent } from "../legal-workflow";

// Example 1: Console logging with trace events
async function basicTraceExample() {
  console.log("=== Basic Trace Events Example ===\n");

  const input = `
    Tipo de Peça: Petição Inicial
    Caso: Ação de incumprimento contratual
    Factos: Contrato celebrado em 01/01/2024, valor de €5.000 não pago.
    Fontes: Código Civil Português, artigos 405.º e 798.º
  `;

  const result = await runWorkflow({
    input_as_text: input,
    onTraceEvent: (event: TraceEvent) => {
      // Log each trace event with timestamp and type
      console.log(`[${event.timestamp}] ${event.type.toUpperCase()}: ${event.data?.message || ''}`);
      
      // Log additional details if available
      if (event.data?.toolName) {
        console.log(`  └─ Tool: ${event.data.toolName}`);
      }
      if (event.data?.error) {
        console.error(`  └─ Error: ${event.data.error}`);
      }
    }
  });

  console.log("\n=== Result ===");
  console.log(result.output_text);
}

// Example 2: Collecting trace events for frontend display
interface TraceLog {
  events: TraceEvent[];
  currentStatus: string;
  progress: number;
}

async function frontendTraceExample() {
  console.log("\n=== Frontend Trace Collection Example ===\n");

  const traceLog: TraceLog = {
    events: [],
    currentStatus: 'Initializing...',
    progress: 0
  };

  const input = "Redige uma contestação sobre responsabilidade civil";

  const result = await runWorkflow({
    input_as_text: input,
    enableStreaming: true,
    onStreamUpdate: (chunk) => {
      // Update UI with streaming text
      process.stdout.write(chunk);
    },
    onTraceEvent: (event: TraceEvent) => {
      // Collect all events
      traceLog.events.push(event);

      // Update current status based on event type
      switch (event.type) {
        case 'workflow_start':
          traceLog.currentStatus = '🚀 Starting workflow...';
          traceLog.progress = 10;
          break;
        case 'guardrails_check':
          traceLog.currentStatus = '🛡️ Checking safety guardrails...';
          traceLog.progress = 20;
          break;
        case 'guardrails_passed':
          traceLog.currentStatus = '✅ Safety checks passed';
          traceLog.progress = 30;
          break;
        case 'agent_thinking':
          traceLog.currentStatus = '🤔 Agent analyzing request...';
          traceLog.progress = 40;
          break;
        case 'tool_call_start':
          traceLog.currentStatus = `🔧 Using tool: ${event.data?.toolName}`;
          traceLog.progress = 50;
          break;
        case 'tool_call_end':
          traceLog.currentStatus = '✅ Tool execution completed';
          traceLog.progress = 60;
          break;
        case 'generation_start':
          traceLog.currentStatus = '✍️ Generating response...';
          traceLog.progress = 70;
          break;
        case 'generation_chunk':
          traceLog.currentStatus = '✍️ Writing document...';
          traceLog.progress = 80;
          break;
        case 'generation_complete':
          traceLog.currentStatus = '✅ Response generated';
          traceLog.progress = 90;
          break;
        case 'workflow_complete':
          traceLog.currentStatus = '🎉 Workflow completed successfully';
          traceLog.progress = 100;
          break;
        case 'error':
          traceLog.currentStatus = `❌ Error: ${event.data?.error}`;
          break;
      }

      // In a real app, this would update React/Vue state to re-render UI
      console.log(`\n[${traceLog.progress}%] ${traceLog.currentStatus}`);
    }
  });

  console.log("\n\n=== Trace Summary ===");
  console.log(`Total events: ${traceLog.events.length}`);
  console.log(`Final status: ${traceLog.currentStatus}`);
  console.log(`Output length: ${result.output_text?.length || 0} characters`);
  
  return { result, traceLog };
}

// Example 3: React-style trace event handler
function createReactTraceHandler(setState: (state: any) => void) {
  return (event: TraceEvent) => {
    setState((prevState: any) => ({
      ...prevState,
      traceEvents: [...(prevState.traceEvents || []), event],
      currentEvent: event,
      status: getStatusMessage(event),
      progress: getProgressPercentage(event),
      showToolDetails: event.type === 'tool_call_start' || event.type === 'tool_call_end',
      toolName: event.data?.toolName,
      isError: event.type === 'error',
      errorMessage: event.data?.error
    }));
  };
}

function getStatusMessage(event: TraceEvent): string {
  const messages: Record<TraceEvent['type'], string> = {
    'workflow_start': 'Inicializando fluxo de trabalho...',
    'guardrails_check': 'Verificando segurança da entrada...',
    'guardrails_passed': 'Verificações de segurança aprovadas ✓',
    'guardrails_failed': 'Entrada bloqueada por medidas de segurança',
    'agent_thinking': 'Analisando seu pedido...',
    'tool_call_start': `Consultando: ${event.data?.toolName || 'ferramenta'}`,
    'tool_call_end': 'Consulta concluída ✓',
    'generation_start': 'Gerando documento...',
    'generation_chunk': 'Escrevendo...',
    'generation_complete': 'Documento gerado com sucesso ✓',
    'workflow_complete': 'Processo concluído!',
    'error': 'Erro no processamento'
  };
  return messages[event.type] || event.data?.message || '';
}

function getProgressPercentage(event: TraceEvent): number {
  const progress: Record<TraceEvent['type'], number> = {
    'workflow_start': 10,
    'guardrails_check': 20,
    'guardrails_passed': 30,
    'guardrails_failed': 0,
    'agent_thinking': 40,
    'tool_call_start': 50,
    'tool_call_end': 60,
    'generation_start': 70,
    'generation_chunk': 80,
    'generation_complete': 90,
    'workflow_complete': 100,
    'error': 0
  };
  return progress[event.type] || 0;
}

// Example 4: Vue-style trace event handler
function createVueTraceHandler(state: any) {
  return (event: TraceEvent) => {
    state.traceEvents.push(event);
    state.currentEvent = event;
    state.status = getStatusMessage(event);
    state.progress = getProgressPercentage(event);
    
    if (event.type === 'tool_call_start') {
      state.activeTool = event.data?.toolName;
    } else if (event.type === 'tool_call_end') {
      state.activeTool = null;
    }
    
    if (event.type === 'error') {
      state.hasError = true;
      state.errorMessage = event.data?.error;
    }
  };
}

// Example 5: Complete usage with streaming and traces
async function completeExample() {
  console.log("\n=== Complete Example: Streaming + Traces ===\n");

  let outputText = "";
  const traces: TraceEvent[] = [];

  const result = await runWorkflow({
    input_as_text: `
      Tipo de Peça: Petição Inicial
      Caso: Ação de responsabilidade civil por acidente de viação
      Fontes: Código Civil, artigos 483.º e seguintes
    `,
    enableStreaming: true,
    onStreamUpdate: (chunk) => {
      outputText += chunk;
      // In a real app: update UI with new text
      process.stdout.write(chunk);
    },
    onTraceEvent: (event) => {
      traces.push(event);
      // In a real app: update status bar, progress indicator, etc.
      console.log(`\n[${event.type}] ${event.data?.message || ''}`);
    },
    groupId: "conversation_123" // Track this conversation
  });

  console.log("\n\n=== Execution Summary ===");
  console.log(`Total trace events: ${traces.length}`);
  console.log(`Tool calls: ${traces.filter(e => e.type === 'tool_call_start').length}`);
  console.log(`Errors: ${traces.filter(e => e.type === 'error').length}`);
  console.log(`Output length: ${result.output_text?.length || 0} chars`);
  console.log(`Duration: ${
    traces.find(e => e.type === 'workflow_complete')?.data?.metadata?.duration_ms || 'N/A'
  }ms`);

  return { result, traces, outputText };
}

// Run examples
async function main() {
  // Uncomment the example you want to run:
  
  // await basicTraceExample();
  // await frontendTraceExample();
  await completeExample();
}

// Uncomment to run
// main().catch(console.error);

export {
  basicTraceExample,
  frontendTraceExample,
  createReactTraceHandler,
  createVueTraceHandler,
  completeExample,
  main,
  getStatusMessage,
  getProgressPercentage
};

