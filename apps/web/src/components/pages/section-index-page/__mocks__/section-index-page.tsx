import type * as TModule from '@web/components/pages/section-index-page/section-index-page';
import { MOCK_SECTION_INDEX_PAGE_STUB_TEST_ID } from '@web/testing/shared/page-stub/fixtures';
import type { ComponentProps } from 'react';

export const SectionIndexPage = vi.fn(
  ({ type }: ComponentProps<typeof TModule.SectionIndexPage>) => (
    <div data-testid={MOCK_SECTION_INDEX_PAGE_STUB_TEST_ID}>{type}</div>
  ),
);
