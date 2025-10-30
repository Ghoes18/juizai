import { NextRequest, NextResponse } from 'next/server';
import { createDocument } from '@/lib/db/documents';
import { processDocument } from '@/lib/queue/document-processor';

const normalizeSources = (sources?: unknown): string | undefined => {
  if (!sources) return undefined;

  if (Array.isArray(sources)) {
    const mapped = sources
      .map((value) => (typeof value === 'string' ? value.trim() : ''))
      .filter(Boolean);
    return mapped.length ? mapped.join('\n') : undefined;
  }

  if (typeof sources === 'string') {
    const mapped = sources
      .split(/\r?\n|;/)
      .map((value) => value.trim())
      .filter(Boolean);
    return mapped.length ? mapped.join('\n') : undefined;
  }

  return undefined;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Request body must be a JSON object.' },
        { status: 400 }
      );
    }

    // Validate required fields
    if (!body.tipo?.trim()) {
      return NextResponse.json(
        { error: 'Tipo de documento é obrigatório.' },
        { status: 400 }
      );
    }

    if (!body.factos?.trim()) {
      return NextResponse.json(
        { error: 'Factos são obrigatórios.' },
        { status: 400 }
      );
    }

    // Extract user_id from request (for now optional, will be from auth later)
    const userId = body.user_id || body.userId || undefined;

    // Create document record with status 'pending'
    const document = await createDocument({
      user_id: userId,
      tipo: body.tipo.trim(),
      area: body.area?.trim(),
      tribunal: body.tribunal?.trim(),
      partes: body.partes?.trim(),
      pedido: body.pedido?.trim(),
      factos: body.factos.trim(),
      fontes: normalizeSources(body.fontes),
      contextoAdicional: body.contextoAdicional?.trim(),
      preset: ((): 'fast' | 'balanced' | 'thorough' | 'custom' | undefined => {
        const v = typeof body.preset === 'string' ? body.preset.trim() : undefined;
        return v === 'fast' || v === 'balanced' || v === 'thorough' || v === 'custom' ? v : undefined;
      })(),
      reasoningEffort: ((): 'low' | 'medium' | 'high' | undefined => {
        const v = typeof body.reasoningEffort === 'string' ? body.reasoningEffort.trim() : undefined;
        return v === 'low' || v === 'medium' || v === 'high' ? v : undefined;
      })(),
      reasoningSummary: ((): 'auto' | 'concise' | 'detailed' | undefined => {
        const v = typeof body.reasoningSummary === 'string' ? body.reasoningSummary.trim() : undefined;
        return v === 'auto' || v === 'concise' || v === 'detailed' ? v : undefined;
      })(),
    });

    // Trigger background processing (fire and forget)
    // Process the document in the background without blocking the response
    processDocument(document).catch((error) => {
      console.error('Background processing error:', error);
    });

    // Return document ID immediately
    return NextResponse.json({
      documentId: document.id,
      status: document.status,
      message: 'Document generation started',
    });
  } catch (error) {
    console.error('Async document creation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
