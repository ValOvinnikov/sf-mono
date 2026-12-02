import { faker } from '@faker-js/faker';
import { env } from '@web/utils/env/env';

import { getPlatformOrigin } from './get-platform-origin';

vi.mock('@web/utils/env/env');

const MOCK_PLATFORM_ORIGIN = new URL(faker.internet.url()).origin;

describe(getPlatformOrigin, () => {
  it('returns the origin of the platform address, without its path', () => {
    Object.assign(env, {
      PLATFORM_APP_URL: `${MOCK_PLATFORM_ORIGIN}/${faker.lorem.slug()}`,
    });

    expect(getPlatformOrigin()).toBe(MOCK_PLATFORM_ORIGIN);
  });

  it('returns undefined when no platform address is configured', () => {
    Object.assign(env, { PLATFORM_APP_URL: undefined });

    expect(getPlatformOrigin()).toBeUndefined();
  });
});
