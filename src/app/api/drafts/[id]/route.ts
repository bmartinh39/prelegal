import { NextResponse } from 'next/server';
import { getDraftService } from '@/server/drafts';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = getDraftService().get(id);

  if (!view) {
    return NextResponse.json({ error: 'Borrador no encontrado.' }, { status: 404 });
  }

  return NextResponse.json(view);
}
