import { CONTENT_SECTION } from '@platform/constants/content-editor';
import type { TMediaImageUse } from '@platform/server/content/media/media-library-shapes';
import { createMockFaker } from '@platform/testing/mock-faker';
import { adminRoutes } from '@platform/utils/routes/routes';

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
