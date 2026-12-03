import { ContentDocumentFormProvider } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  mockLinkDocument,
  mockPublishContent,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/fixtures';
import { renderWithIntl } from '@platform/testing/custom-render';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import type { TContentDocument } from '@shinefold/config/types';
import type { ReactNode } from 'react';

export const renderInContentDocumentForm = (
  ui: ReactNode,
  {
    document = mockLinkDocument(),
    archivedNoticeId,
    saveDraft = mockSaveContentDraft(),
  }: {
    document?: TContentDocument;
    archivedNoticeId?: string;
    saveDraft?: TSaveContentDraft;
  } = {},
) =>
  renderWithIntl(
    <ContentDocumentFormProvider
      initialDocument={document}
      revision={MOCK_CONTENT_REVISION}
      saveDraft={saveDraft}
      publishContent={mockPublishContent()}
      status={CONTENT_DOCUMENT_STATUS.DRAFT}
      context={MOCK_CONTENT_MODEL_CONTEXT}
      siteAddress={MOCK_TENANT_DOMAIN}
      archivedNoticeId={archivedNoticeId}
    >
      {ui}
    </ContentDocumentFormProvider>,
  );
