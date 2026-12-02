import {
  ContentDocumentFormProvider,
  type TContentReferences,
} from '@platform/components/features/content-editor/content-document-form';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  mockContentReferences,
  mockLinkDocument,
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
    references = mockContentReferences(),
  }: {
    document?: TContentDocument;
    archivedNoticeId?: string;
    references?: TContentReferences;
  } = {},
) =>
  renderWithIntl(
    <ContentDocumentFormProvider
      initialDocument={document}
      context={MOCK_CONTENT_MODEL_CONTEXT}
      references={references}
      siteAddress={MOCK_TENANT_DOMAIN}
      archivedNoticeId={archivedNoticeId}
    >
      {ui}
    </ContentDocumentFormProvider>,
  );
