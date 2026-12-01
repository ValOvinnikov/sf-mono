import { SANITY_CONTENT_REVALIDATE_SECONDS } from '@shinefold/config';
import {
  MOCK_AUTHOR_CACHE_TAG,
  MOCK_POSTS_CACHE_TAG,
  mockCacheTag,
} from '@shinefold/service/testing/sanity/query/cache-tags';
import {
  MOCK_STORE_TENANT_ID,
  mockStoreTenant,
} from '@shinefold/service/testing/store/fixtures';
import { MOCK_TENANT } from '@shinefold/service/testing/tenant';

import { isr } from './isr';

const POSTS_TAG = 'posts';
const AUTHOR_TAG = 'author';
const LIVE_CONTENT_ON = '1';

const mockEnv = vi.hoisted(() => ({
  SANITY_LIVE_CONTENT: undefined as '1' | undefined,
}));

vi.mock('@shinefold/service/utils/env/env', () => ({ env: mockEnv }));

function taggedCache(tags: string[]) {
  return { next: { revalidate: SANITY_CONTENT_REVALIDATE_SECONDS, tags } };
}

describe(isr, () => {
  afterEach(() => {
    mockEnv.SANITY_LIVE_CONTENT = undefined;
    vi.unstubAllEnvs();
  });

  it("scopes every tag to the context's cache scope", () => {
    const options = isr([POSTS_TAG, AUTHOR_TAG], MOCK_TENANT);

    expect(options).toEqual(
      taggedCache([MOCK_POSTS_CACHE_TAG, MOCK_AUTHOR_CACHE_TAG]),
    );
  });

  it("scopes a store tenant's tags to its tenant id", () => {
    const options = isr(POSTS_TAG, mockStoreTenant());

    expect(options).toEqual(
      taggedCache([mockCacheTag(POSTS_TAG, MOCK_STORE_TENANT_ID)]),
    );
  });

  it('accepts a single tag string the same as an array of one', () => {
    const options = isr(POSTS_TAG, MOCK_TENANT);

    expect(options).toEqual(taggedCache([MOCK_POSTS_CACHE_TAG]));
  });

  it('bypasses the fetch cache in development with live content on', () => {
    vi.stubEnv('NODE_ENV', 'development');
    mockEnv.SANITY_LIVE_CONTENT = LIVE_CONTENT_ON;

    const options = isr(POSTS_TAG, MOCK_TENANT);

    expect(options).toEqual({ cache: 'no-store' });
  });

  it.each([
    { nodeEnv: 'development', liveContent: undefined },
    { nodeEnv: 'production', liveContent: LIVE_CONTENT_ON },
  ] as const)(
    'keeps the tagged cache in $nodeEnv with live content $liveContent',
    ({ nodeEnv, liveContent }) => {
      vi.stubEnv('NODE_ENV', nodeEnv);
      mockEnv.SANITY_LIVE_CONTENT = liveContent;

      const options = isr(POSTS_TAG, MOCK_TENANT);

      expect(options).toEqual(taggedCache([MOCK_POSTS_CACHE_TAG]));
    },
  );
});
