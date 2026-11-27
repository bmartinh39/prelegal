import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDraftService } from '@/server/drafts';

export const runtime = 'nodejs';

const bodySchema = z.object({
  templateId: z.enum(['mutual-nda', 'unilateral-nda', 'software-pilot', 'dpa']),
});

export async function GET() {
  return NextResponse.json(getDraftService().list());
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: 'Plantilla no válida.' }, { status: 400 });
  }

  const view = getDraftService().create(parsed.data.templateId);
  return NextResponse.json(view, { status: 201 });
}
