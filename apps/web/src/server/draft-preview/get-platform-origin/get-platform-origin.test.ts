import { faker } from '@faker-js/faker';
import { env } from '@web/utils/env/env';

import { getPlatformOrigin } from './get-platform-origin';

faker.seed(8482);

vi.mock('@web/utils/env/env');

const MOCK_PLATFORM_ORIGIN = new URL(faker.internet.url()).origin;
const MOCK_PLATFORM_PATH = faker.lorem.slug();

describe(getPlatformOrigin, () => {
  it('returns the origin of the platform address, without its path', () => {
    Object.assign(env, {
      PLATFORM_APP_URL: `${MOCK_PLATFORM_ORIGIN}/${MOCK_PLATFORM_PATH}`,
    });

    expect(getPlatformOrigin()).toBe(MOCK_PLATFORM_ORIGIN);
  });

  it('returns undefined when no platform address is configured', () => {
    Object.assign(env, { PLATFORM_APP_URL: undefined });

    expect(getPlatformOrigin()).toBeUndefined();
  });
});
