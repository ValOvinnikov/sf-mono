import type { ITenantLocalizedParams } from '@shinefold/config';
import { TagPage } from '@web/components/pages/tag-page';
import { buildTagMetadata } from '@web/metadata/tag-metadata';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<ITenantLocalizedParams & { slug: string }>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
  await enterDraftPreview(params);
  const { slug } = await params;
  return buildTagMetadata(slug);
}

export default async function DraftTagDetailPage({ params }: TProps) {
  const { slug } = await params;
  await enterDraftPreview(params);

  return <TagPage slug={slug} />;
}
