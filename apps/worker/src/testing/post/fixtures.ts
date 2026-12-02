import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { MOCK_CONTENT_ASSET_ID } from '@shinefold/db/testing/content-assets/fixtures';
import { createMockFaker } from '@worker/testing/mock-faker';
import type { TStorePost } from '@worker/utils/tenant-content/read-store-post';

const mockFaker = createMockFaker(7162);

export const MOCK_POST_ID = mockFaker.string.uuid();

export const MOCK_POST_COVER_PATH = `/${mockFaker.system.fileName()}`;

export function mockStorePost(overrides: Partial<TStorePost> = {}): TStorePost {
  return {
    _id: MOCK_POST_ID,
    _type: POST_PAGE_TYPE,
    title: mockFaker.lorem.sentence(),
    slug: { _type: 'slug', current: mockFaker.lorem.slug() },
    publishedAt: mockFaker.date.past().toISOString(),
    sendToSubscribers: true,
    heroImage: {
      _type: 'imageWithAlt',
      asset: { _type: 'reference', _ref: MOCK_CONTENT_ASSET_ID },
    },
    ...overrides,
  };
}
