import { ContentDocumentFormProvider } from '@platform/components/features/content-editor/content-document-form';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-action';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  mockLinkDocument,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/fixtures';
import { renderWithIntl } from '@platform/testing/custom-render';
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
      context={MOCK_CONTENT_MODEL_CONTEXT}
      archivedNoticeId={archivedNoticeId}
    >
      {ui}
    </ContentDocumentFormProvider>,
  );
