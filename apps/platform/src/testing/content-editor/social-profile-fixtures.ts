import { SANITY_BUILT_IN_TYPE } from '@platform/constants/content-editor';
import { SOCIAL_PROFILE_TYPE } from '@platform/utils/menu-items/footer-fields';
import { SOCIAL_PLATFORMS } from '@shinefold/config/constants';
import type { TContentValue } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

const socialProfileFaker = createMockFaker(8413);

export const mockSocialProfile = (
  overrides: Partial<TContentValue> = {},
): TContentValue => ({
  _key: socialProfileFaker.string.alphanumeric(12),
  _type: SOCIAL_PROFILE_TYPE,
  link: {
    _type: SANITY_BUILT_IN_TYPE.REFERENCE,
    _ref: socialProfileFaker.string.uuid(),
  },
  platform: SOCIAL_PLATFORMS.GITHUB,
  ...overrides,
});
