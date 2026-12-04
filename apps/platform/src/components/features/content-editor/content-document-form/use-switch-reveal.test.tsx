import { ContentDocumentFormProvider } from '@platform/components/features/content-editor/content-document-form/content-document-form-provider';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import {
  mockPublishContent,
  mockSaveContentDraft,
} from '@platform/testing/content-editor/action-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_CONTENT_REVISION,
} from '@platform/testing/content-editor/fixtures';
import { mockContentReferences } from '@platform/testing/content-editor/reference-fixtures';
import { AppProviders, renderHook } from '@platform/testing/custom-render';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import {
  SECTION_NAVIGATION_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  SHOW_PREVIOUS_NEXT_LINKS_FIELD,
  SHOW_SECTION_NAVIGATION_FIELD,
  SHOW_SUB_PAGES_IN_NAVIGATION_FIELD,
} from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';

import { useSwitchReveal } from './use-switch-reveal';

const LandingPageForm = ({ children }: IWithChildren) => (
  <AppProviders>
    <ContentDocumentFormProvider
      loaded={{
        document: { _id: MOCK_CONTENT_DOCUMENT_ID, _type: 'page_landing' },
        revision: MOCK_CONTENT_REVISION,
        status: CONTENT_DOCUMENT_STATUS.DRAFT,
      }}
      actions={{
        saveDraft: mockSaveContentDraft(),
        publishContent: mockPublishContent(),
      }}
      context={MOCK_CONTENT_MODEL_CONTEXT}
      references={mockContentReferences()}
      site={{ address: MOCK_TENANT_DOMAIN, currency: undefined }}
    >
      {children}
    </ContentDocumentFormProvider>
  </AppProviders>
);

const revealAt = (name: string) =>
  renderHook(() => useSwitchReveal([name]), { wrapper: LandingPageForm }).result
    .current;

describe(useSwitchReveal, () => {
  it('lists the fields a switch reveals', () => {
    const { dependents } = revealAt(SECTION_NAVIGATION_FIELD);

    expect(dependents).toEqual([
      SECTION_NAVIGATION_TITLE_FIELD,
      SHOW_PREVIOUS_NEXT_LINKS_FIELD,
      SHOW_SUB_PAGES_IN_NAVIGATION_FIELD,
    ]);
  });

  it.each([
    { name: SECTION_NAVIGATION_TITLE_FIELD, expected: true },
    { name: SHOW_SECTION_NAVIGATION_FIELD, expected: false },
  ])('marks $name as revealed by a switch: $expected', ({ name, expected }) => {
    const { isRevealedBySwitch } = revealAt(name);

    expect(isRevealedBySwitch).toBe(expected);
  });
});
