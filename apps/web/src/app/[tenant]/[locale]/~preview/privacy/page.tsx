import type { ITenantLocalizedParams } from '@shinefold/config';
import { SectionIndexPage } from '@web/components/pages/section-index-page';
import { buildSectionIndexMetadata } from '@web/metadata/section-index-metadata';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<ITenantLocalizedParams>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
  await enterDraftPreview(params);
  return buildSectionIndexMetadata('page_privacyIndex');
}

export default async function DraftPrivacyIndexRoute({ params }: TProps) {
  await enterDraftPreview(params);

  return <SectionIndexPage type="page_privacyIndex" />;
}
