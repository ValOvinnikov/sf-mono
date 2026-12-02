import type * as TModule from '@web/components/pages/section-document-page/section-document-page';
import { MOCK_SECTION_DOCUMENT_PAGE_STUB_TEST_ID } from '@web/testing/shared/page-stub/fixtures';
import type { ComponentProps } from 'react';

export const SectionDocumentPage = vi.fn(
  ({ type, slug }: ComponentProps<typeof TModule.SectionDocumentPage>) => (
    <div data-testid={MOCK_SECTION_DOCUMENT_PAGE_STUB_TEST_ID}>
      {type}:{slug}
    </div>
  ),
);
