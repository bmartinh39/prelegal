import { notFound } from 'next/navigation';
import { Workspace } from '@/components/workspace/Workspace';
import { getDraftService } from '@/server/drafts';

export const dynamic = 'force-dynamic';

export default async function DraftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = getDraftService().get(id);

  if (!view) notFound();

  return <Workspace initialView={view} />;
}
