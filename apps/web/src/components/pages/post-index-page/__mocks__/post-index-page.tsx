import type * as TModule from '@web/components/pages/post-index-page/post-index-page';
import { MOCK_POST_INDEX_PAGE_STUB_TEST_ID } from '@web/testing/shared/page-stub/fixtures';
import type { ComponentProps } from 'react';

export const PostIndexPage = vi.fn(
  ({ page }: ComponentProps<typeof TModule.PostIndexPage>) => (
    <div data-testid={MOCK_POST_INDEX_PAGE_STUB_TEST_ID}>{page}</div>
  ),
);
