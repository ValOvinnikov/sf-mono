import type { ITenantLocalizedParams } from '@shinefold/config';
import { SectionDocumentPage } from '@web/components/pages/section-document-page';
import { buildSectionDocumentMetadata } from '@web/metadata/section-document-metadata';
import { enterDraftPreview } from '@web/server/draft-preview/enter-draft-preview/enter-draft-preview';
import type { Metadata } from 'next';

type TProps = {
  params: Promise<ITenantLocalizedParams & { slug: string }>;
};

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
  await enterDraftPreview(params);
  const { slug } = await params;
  return buildSectionDocumentMetadata('page_privacyDocument', slug);
}

export default async function DraftPrivacyDocumentPage({ params }: TProps) {
  const { slug } = await params;
  await enterDraftPreview(params);

  return <SectionDocumentPage type="page_privacyDocument" slug={slug} />;
}
