import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AnswerValidationError } from '@/document/Draft';
import { getDraftService } from '@/server/drafts';

export const runtime = 'nodejs';

const bodySchema = z.object({
  key: z.string().min(1),
  value: z.union([z.string(), z.number(), z.boolean(), z.array(z.string())]),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Respuesta no válida.' }, { status: 400 });
  }

  try {
    const view = getDraftService().answer(id, parsed.data.key, parsed.data.value);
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
