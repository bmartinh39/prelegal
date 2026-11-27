'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getDraftService } from '@/server/drafts';

const templateIdSchema = z.enum(['mutual-nda', 'unilateral-nda', 'software-pilot', 'dpa']);

export async function createDraftAction(formData: FormData) {
  const parsed = templateIdSchema.safeParse(formData.get('templateId'));
  if (!parsed.success) {
    throw new Error('Plantilla no válida.');
  }

  const view = getDraftService().create(parsed.data);
  redirect(`/drafts/${view.draft.id}`);
}
