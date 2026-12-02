import type { TRawPostDetail } from '@shinefold/service/features/pages/post/adaptor/detail-page/transformer';
import type { TRawPersonCard } from '@shinefold/service/shared/transformers/person/to-person-card';
import {
  MOCK_AUTHOR_AVATAR_ALT,
  MOCK_AUTHOR_ID,
  MOCK_AUTHOR_NAME,
} from '@shinefold/service/testing/entities/fixtures';
import { mockRawSanityImage } from '@shinefold/service/testing/shared/image';

export function mockRawAuthor(
  overrides: Partial<TRawPostDetail['author']> = {},
): TRawPostDetail['author'] {
  return {
    _id: MOCK_AUTHOR_ID,
    name: MOCK_AUTHOR_NAME,
    image: mockRawSanityImage(MOCK_AUTHOR_AVATAR_ALT),
    profilePage: null,
    role: 'Writer',
    bio: null,
    socialLinks: null,
    ...overrides,
  };
}

export function mockRawPersonCard(
  overrides: Partial<TRawPersonCard> = {},
): TRawPersonCard {
  const { _id, name } = mockRawAuthor();

  return { _id, name, image: null, profilePage: null, ...overrides };
}
