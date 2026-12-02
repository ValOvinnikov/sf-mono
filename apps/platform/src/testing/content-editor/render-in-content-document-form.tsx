import { ContentDocumentFormProvider } from '@platform/components/features/content-editor/content-document-form';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_SITE_ADDRESS,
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
      siteAddress={MOCK_SITE_ADDRESS}
      archivedNoticeId={archivedNoticeId}
    >
      {ui}
    </ContentDocumentFormProvider>,
  );
