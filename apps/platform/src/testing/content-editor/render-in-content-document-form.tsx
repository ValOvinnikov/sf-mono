import {
  ContentDocumentFormProvider,
  type TContentReferences,
} from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  mockLinkDocument,
  mockPublishContent,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/fixtures';
import { mockContentReferences } from '@platform/testing/content-editor/reference-fixtures';
import { renderWithIntl } from '@platform/testing/custom-render';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import type { TCurrency } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import type { ReactNode } from 'react';

export const renderInContentDocumentForm = (
  ui: ReactNode,
  {
    document = mockLinkDocument(),
    archivedNoticeId,
    references = mockContentReferences(),
    saveDraft = mockSaveContentDraft(),
    siteCurrency,
  }: {
    document?: TContentDocument;
    archivedNoticeId?: string;
    references?: TContentReferences;
    saveDraft?: TSaveContentDraft;
    siteCurrency?: TCurrency;
  } = {},
) =>
  renderWithIntl(
    <ContentDocumentFormProvider
      loaded={{
        document,
        revision: MOCK_CONTENT_REVISION,
        status: CONTENT_DOCUMENT_STATUS.DRAFT,
      }}
      actions={{ saveDraft, publishContent: mockPublishContent() }}
      context={MOCK_CONTENT_MODEL_CONTEXT}
      references={references}
      site={{ address: MOCK_TENANT_DOMAIN, currency: siteCurrency }}
      archivedNoticeId={archivedNoticeId}
    >
      {ui}
    </ContentDocumentFormProvider>,
  );
