import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import type { TRawPostDetail } from '@shinefold/service/features/pages/post/adaptor/detail-page/transformer';
import { mockRawAuthor } from '@shinefold/service/testing/entities/author';
import { mockRawTag } from '@shinefold/service/testing/entities/fixtures';
import { mockRawPostSummary } from '@shinefold/service/testing/pages/fixtures';
import {
  MOCK_POST_SLUG,
  mockRawSeo,
} from '@shinefold/service/testing/shared/fixtures';

export function mockRawPostDetail(
  overrides: Partial<TRawPostDetail> = {},
): TRawPostDetail {
  return {
    ...mockRawPostSummary(),
    body: [],
    postTakeaways: null,
    seo: mockRawSeo(),
    author: mockRawAuthor(),
    tags: [mockRawTag()],
    hero: null,
    modules: [],
    translations: [{ language: LOCALE_ISO_CODES.EN, slug: MOCK_POST_SLUG }],
    ...overrides,
  };
}
