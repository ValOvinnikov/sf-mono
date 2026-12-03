import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TMediaImageUse } from '@platform/server/content/media/media-library-shapes';
import { adminRoutes } from '@platform/utils/routes/routes';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentAssetUse } from '@shinefold/db/queries/content-assets/list-content-asset-uses/list-content-asset-uses';

const useFaker = createMockFaker(8453);

export const mockMediaImageUse = (
  overrides: Partial<TMediaImageUse> = {},
): TMediaImageUse => {
  const id = useFaker.string.uuid();

  return {
    id,
    title: useFaker.lorem.words(3),
    href: adminRoutes.dashboardContentDocument(CONTENT_SECTION.POSTS, id),
    ...overrides,
  };
};

export const mockContentAssetUse = (
  overrides: Partial<TContentAssetUse> = {},
): TContentAssetUse => ({
  id: useFaker.string.uuid(),
  type: POST_PAGE_TYPE,
  language: undefined,
  title: useFaker.lorem.words(3),
  isUsedByPublishedCopy: true,
  ...overrides,
});
