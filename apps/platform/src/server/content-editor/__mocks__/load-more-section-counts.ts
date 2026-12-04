import { MOCK_MORE_SECTION_COUNTS } from '@platform/testing/content-editor/more-fixtures';

export const loadMoreSectionCounts = vi.fn(
  async () => MOCK_MORE_SECTION_COUNTS,
);
