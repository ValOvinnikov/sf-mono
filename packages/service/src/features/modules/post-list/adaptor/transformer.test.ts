import {
  BRAND_VARIANT,
  CARD_STYLE,
  CONTENT_ALIGNMENT,
  GRID_COLUMNS,
} from '@shinefold/config/constants';
import {
  MOCK_POST_LIST_PAGE_SIZE,
  MOCK_RECENT_POSTS_HEADING,
} from '@shinefold/service/testing/modules/fixtures';
import {
  MOCK_POST_LIST_TOTAL_PAGES,
  MOCK_POST_LIST_TOTAL_POSTS,
  mockRawPostListModule,
} from '@shinefold/service/testing/modules/post-list/fixtures';
import { mockRawPostCard } from '@shinefold/service/testing/pages/fixtures';
import {
  MOCK_POST_ID,
  mockRawWideLayout,
} from '@shinefold/service/testing/shared/fixtures';
import {
  mockRawModuleHeadingBlock,
  mockModuleHeadingBlockView,
} from '@shinefold/service/testing/shared/localized';

import { toPostListModule, type TRawPostListModulePosts } from './transformer';

const MOCK_NO_POSTS: TRawPostListModulePosts = { posts: [], total: 0 };
const MOCK_CURRENT_PAGE = 2;

describe(toPostListModule, () => {
  it('maps the heading block', () => {
    const raw = mockRawPostListModule({
      headingBlock: mockRawModuleHeadingBlock(MOCK_RECENT_POSTS_HEADING),
    });

    const module = toPostListModule(raw, MOCK_NO_POSTS, 1);

    expect(module.headingBlock).toEqual(
      mockModuleHeadingBlockView(MOCK_RECENT_POSTS_HEADING),
    );
  });

  it.each([
    { brandVariant: BRAND_VARIANT.SECONDARY },
    { contentAlignment: CONTENT_ALIGNMENT.CENTER },
    { showImages: true },
    { showImages: false },
    { cardStyle: CARD_STYLE.FILLED, columns: GRID_COLUMNS.THREE },
  ])('keeps an authored %o', (authored) => {
    const module = toPostListModule(
      mockRawPostListModule(authored),
      MOCK_NO_POSTS,
      1,
    );

    expect(module).toMatchObject(authored);
  });

  it.each([
    [{ contentAlignment: null }, { contentAlignment: undefined }],
    [{ layout: null }, { layout: undefined }],
  ])('maps an unset %o to %o', (unset, expected) => {
    const module = toPostListModule(
      mockRawPostListModule(unset),
      MOCK_NO_POSTS,
      1,
    );

    expect(module).toMatchObject(expected);
  });

  it('keeps a fully-authored layout', () => {
    const layout = mockRawWideLayout();
    const raw = mockRawPostListModule({ layout });

    const module = toPostListModule(raw, MOCK_NO_POSTS, 1);

    expect(module.layout).toEqual(layout);
  });

  it('maps each post to a post card', () => {
    const module = toPostListModule(
      mockRawPostListModule(),
      { posts: [mockRawPostCard()], total: 1 },
      1,
    );

    expect(module.posts.map(({ id }) => id)).toEqual([MOCK_POST_ID]);
  });

  it('carries the current page and counts every page of matches', () => {
    const module = toPostListModule(
      mockRawPostListModule({ pageSize: MOCK_POST_LIST_PAGE_SIZE }),
      { posts: [], total: MOCK_POST_LIST_TOTAL_POSTS },
      MOCK_CURRENT_PAGE,
    );

    expect(module).toMatchObject({
      currentPage: MOCK_CURRENT_PAGE,
      totalPages: MOCK_POST_LIST_TOTAL_PAGES,
    });
  });
});
