import {
  ContentDocumentFormProvider,
  type TContentReferences,
} from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import {
  ContentLanguageProvider,
  type TContentLanguageState,
} from '@platform/context/content-language-provider';
import type { TSaveContentDraft } from '@platform/server/content/save-content-draft-result';
import {
  mockPublishContent,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/action-fixtures';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockContentReferences } from '@platform/testing/content-editor/reference-fixtures';
import { renderWithIntl } from '@platform/testing/custom-render';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import type { TCurrency } from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import type { ReactNode } from 'react';

export const inContentDocumentForm = (
  ui: ReactNode,
  {
    document = mockLinkDocument(),
    readOnlyNoticeId,
    references = mockContentReferences(),
    saveDraft = mockSaveContentDraft(),
    siteCurrency,
    context = MOCK_CONTENT_MODEL_CONTEXT,
    pageAddresses,
    hiddenFieldNames,
    languageState,
  }: {
    document?: TContentDocument;
    readOnlyNoticeId?: string;
    references?: TContentReferences;
    saveDraft?: TSaveContentDraft;
    siteCurrency?: TCurrency;
    context?: TContentModelContext;
    pageAddresses?: Record<string, string>;
    hiddenFieldNames?: readonly string[];
    languageState?: TContentLanguageState;
  } = {},
) => {
  const form = (
    <ContentDocumentFormProvider
      loaded={{
        document,
        revision: MOCK_CONTENT_REVISION,
        status: CONTENT_DOCUMENT_STATUS.DRAFT,
      }}
      actions={{ saveDraft, publishContent: mockPublishContent() }}
      context={context}
      references={references}
      site={{
        address: MOCK_TENANT_DOMAIN,
        currency: siteCurrency,
        pageAddresses,
        hiddenFieldNames,
      }}
      readOnlyNoticeId={readOnlyNoticeId}
    >
      {ui}
    </ContentDocumentFormProvider>
  );

  return languageState ? (
    <ContentLanguageProvider value={languageState}>
      {form}
    </ContentLanguageProvider>
  ) : (
    form
  );
};

export const renderInContentDocumentForm = (
  ...args: Parameters<typeof inContentDocumentForm>
) => renderWithIntl(inContentDocumentForm(...args));
