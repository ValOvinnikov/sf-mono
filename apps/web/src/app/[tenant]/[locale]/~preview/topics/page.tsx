import type { ITenantLocalizedParams } from '@shinefold/config';
import { TopicIndexPage } from '@web/components/pages/topic-index-page';
import { buildTopicIndexMetadata } from '@web/metadata/topic-index-metadata';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<ITenantLocalizedParams>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
  await enterDraftPreview(params);
  return buildTopicIndexMetadata();
}

export default async function DraftTopicIndexRoute({ params }: TProps) {
  await enterDraftPreview(params);

  return <TopicIndexPage />;
}
