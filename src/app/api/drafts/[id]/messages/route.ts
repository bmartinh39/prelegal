import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AnswerValidationError } from '@/document/Draft';
import { getDraftService } from '@/server/drafts';

export const runtime = 'nodejs';

const bodySchema = z.object({
  text: z.string().trim().min(1, 'Escribe una respuesta.').max(4000),
  questionKey: z.string().min(1).optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Escribe una respuesta válida.' }, { status: 400 });
  }

  try {
    const view = await getDraftService().sendMessage(id, parsed.data.text, parsed.data.questionKey);
    if (!view) {
      return NextResponse.json({ error: 'Borrador no encontrado.' }, { status: 404 });
    }
    return NextResponse.json(view);
  } catch (error) {
    if (error instanceof AnswerValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
