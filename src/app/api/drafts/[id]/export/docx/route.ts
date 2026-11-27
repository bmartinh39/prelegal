import { NextResponse } from 'next/server';
import { IncompleteDocumentError } from '@/document/render';
import { getDraftService } from '@/server/drafts';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const result = await getDraftService().exportDocx(id);
    if (!result) {
      return NextResponse.json({ error: 'Borrador no encontrado.' }, { status: 404 });
    }

    return new NextResponse(new Uint8Array(result.buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${result.filename}"`,
        'Content-Length': String(result.buffer.length),
      },
    });
  } catch (error) {
    if (error instanceof IncompleteDocumentError) {
      return NextResponse.json({ error: error.message, missing: error.missing }, { status: 409 });
    }
    throw error;
  }
}
