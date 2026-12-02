import type { ITenantLocalizedParams } from '@shinefold/config';
import { TopicPage } from '@web/components/pages/topic-page';
import { buildTopicMetadata } from '@web/metadata/topic-metadata';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<ITenantLocalizedParams & { slug: string }>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
  await enterDraftPreview(params);
  const { slug } = await params;
  return buildTopicMetadata(slug);
}

export default async function DraftTopicDetailPage({ params }: TProps) {
  const { slug } = await params;
  await enterDraftPreview(params);

  return <TopicPage slug={slug} />;
}
