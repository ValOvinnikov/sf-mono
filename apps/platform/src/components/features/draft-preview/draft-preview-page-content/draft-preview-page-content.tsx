import { DraftPreviewFrame } from '@platform/components/features/draft-preview/draft-preview-frame';
import { DetailList } from '@platform/components/shared/detail-list';
import { DraftPreviewRefusal } from '@platform/components/shared/draft-preview-refusal';
import { PageHeader } from '@platform/components/shared/page-header';
import { PageStack } from '@platform/components/shared/page-stack';
import { resolveDraftPreview } from '@platform/server/draft-preview/resolve-draft-preview';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { getTranslations } from 'next-intl/server';

export type TDraftPreviewPageContentProps = {
  tenant: TPlatformTenant;
  documentId: string;
};

export const DraftPreviewPageContent = async ({
  tenant,
  documentId,
}: TDraftPreviewPageContentProps) => {
  const [preview, t] = await Promise.all([
    resolveDraftPreview(tenant, documentId),
    getTranslations('draftPreview'),
  ]);

  return (
    <PageStack>
      <PageHeader title={t('title')} description={t('draftNotice')} />
      {preview.isReady ? (
        <>
          <DetailList>
            <DetailList.Row label={t('siteLabel')} isMono={true}>
              {preview.siteUrl}
            </DetailList.Row>
            <DetailList.Row label={t('pathLabel')} isMono={true}>
              {preview.path}
            </DetailList.Row>
          </DetailList>
          <DraftPreviewFrame
            frameUrl={preview.frameUrl}
            publishedUrl={preview.publishedUrl}
          />
        </>
      ) : (
        <DraftPreviewRefusal refusal={preview.refusal} />
      )}
    </PageStack>
  );
};
