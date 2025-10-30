import { NextRequest, NextResponse } from 'next/server';
import { getDocumentById } from '@/lib/db/documents';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'Document ID is required' },
        { status: 400 }
      );
    }

    // Clean up the ID to remove any trailing query parameters or unexpected characters
    const cleanId = id.split('?')[0].trim();

    const document = await getDocumentById(cleanId);
    
    // If document is null due to invalid UUID, return appropriate error
    if (!document && cleanId) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(cleanId)) {
        return NextResponse.json(
          { error: 'Invalid document ID format' },
          { status: 400 }
        );
      }
    }

    if (!document) {
      return NextResponse.json(
        { error: 'Document not found' },
        { status: 404 }
      );
    }

    // Return document status and data (content only if completed)
    return NextResponse.json({
      id: document.id,
      status: document.status,
      tipo: document.tipo,
      area: document.area,
      tribunal: document.tribunal,
      created_at: document.created_at,
      updated_at: document.updated_at,
      completed_at: document.completed_at,
      // Only return content if document is completed
      output_text: document.status === 'completed' ? document.output_text : undefined,
      raw_output: document.status === 'completed' ? document.raw_output : undefined,
      error_message: document.status === 'failed' ? document.error_message : undefined,
    });
  } catch (error) {
    console.error('Get document status error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

