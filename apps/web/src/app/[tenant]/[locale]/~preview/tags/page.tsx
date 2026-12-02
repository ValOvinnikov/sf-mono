import type { ITenantLocalizedParams } from '@shinefold/config';
import { TagIndexPage } from '@web/components/pages/tag-index-page';
import { buildTagIndexMetadata } from '@web/metadata/tag-index-metadata';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<ITenantLocalizedParams>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
  await enterDraftPreview(params);
  return buildTagIndexMetadata();
}

export default async function DraftTagIndexRoute({ params }: TProps) {
  await enterDraftPreview(params);

  return <TagIndexPage />;
}
