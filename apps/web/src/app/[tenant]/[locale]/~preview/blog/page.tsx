import type { ITenantLocalizedParams } from '@shinefold/config';
import { PostIndexPage } from '@web/components/pages/post-index-page';
import { buildPostIndexMetadata } from '@web/metadata/post-index-metadata';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<ITenantLocalizedParams>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
  await enterDraftPreview(params);
  return buildPostIndexMetadata(1);
}

export default async function DraftPostIndexRoute({ params }: TProps) {
  await enterDraftPreview(params);

  return <PostIndexPage page={1} />;
}
