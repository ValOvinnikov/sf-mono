import { MOCK_LINK_TYPE_NAME } from '@platform/testing/content-editor/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { CONTENT_CEILING, POST_PAGE_TYPE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import { isAtContentCeiling } from './is-at-content-ceiling';

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { countPagesAndPosts: vi.fn() } },
}));

const countPagesAndPosts = vi.mocked(
  queries.contentDocuments.countPagesAndPosts,
);

describe(isAtContentCeiling, () => {
  it.each([
    { case: 'at the ceiling', count: CONTENT_CEILING, expected: true },
    { case: 'past the ceiling', count: CONTENT_CEILING + 1, expected: true },
    { case: 'below the ceiling', count: CONTENT_CEILING - 1, expected: false },
  ])('counts a post $case', async ({ count, expected }) => {
    countPagesAndPosts.mockResolvedValueOnce(count);

    await expect(
      isAtContentCeiling(MOCK_TENANT_ID, POST_PAGE_TYPE),
    ).resolves.toBe(expected);
    expect(countPagesAndPosts).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID);
  });

  it('never counts a type that is not a page or post', async () => {
    await expect(
      isAtContentCeiling(MOCK_TENANT_ID, MOCK_LINK_TYPE_NAME),
    ).resolves.toBe(false);
    expect(countPagesAndPosts).not.toHaveBeenCalled();
  });
});
