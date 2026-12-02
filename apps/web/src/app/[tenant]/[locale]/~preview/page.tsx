import type { ITenantLocalizedParams } from '@shinefold/config';
import { HomePage } from '@web/components/pages/home-page';
import { buildHomePageMetadata } from '@web/metadata/home-page-metadata';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<ITenantLocalizedParams>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
  await enterDraftPreview(params);
  return buildHomePageMetadata();
}

export default async function DraftHomeRoute({ params }: TProps) {
  await enterDraftPreview(params);

  return <HomePage />;
}
