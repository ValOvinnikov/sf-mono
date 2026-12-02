import { ContentDocumentFormProvider } from '@platform/components/features/content-editor/content-document-form';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import { renderWithIntl } from '@platform/testing/custom-render';
import type { TContentDocument } from '@shinefold/config/types';
import type { ReactNode } from 'react';

export const renderInContentDocumentForm = (
  ui: ReactNode,
  {
    document = mockLinkDocument(),
    archivedNoticeId,
  }: { document?: TContentDocument; archivedNoticeId?: string } = {},
) =>
  renderWithIntl(
    <ContentDocumentFormProvider
      initialDocument={document}
      context={MOCK_CONTENT_MODEL_CONTEXT}
      archivedNoticeId={archivedNoticeId}
    >
      {ui}
    </ContentDocumentFormProvider>,
  );
