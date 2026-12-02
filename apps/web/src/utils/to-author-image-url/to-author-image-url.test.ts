import { mockStoreTenant } from '@shinefold/service/testing/store/fixtures';
import { mockSanityImage } from '@web/testing/modules/hero/fixtures';
import { SANITY_CDN_HOST } from '@web/testing/shared/sanity-image/constants';
import { mockStoreImageUrl } from '@web/testing/shared/store-image/fixtures';
import { MOCK_TENANT_SANITY_CONTEXT } from '@web/testing/shared/tenant/fixtures';

import { toAuthorImageUrl } from './to-author-image-url';

const MOCK_STORE_URL = mockStoreImageUrl('avatar.jpg');
const MOCK_IMAGE = mockSanityImage({ url: MOCK_STORE_URL });

describe(toAuthorImageUrl, () => {
  it("builds a Sanity tenant's avatar on the tenant's own CDN project", () => {
    const url = new URL(
      toAuthorImageUrl(MOCK_IMAGE, MOCK_TENANT_SANITY_CONTEXT),
    );

    expect(url.host).toBe(SANITY_CDN_HOST);
    expect(url.pathname).toContain(MOCK_TENANT_SANITY_CONTEXT.projectId);
  });

  it("builds a store tenant's avatar through the optimizer over the stored file", () => {
    const url = new URL(
      toAuthorImageUrl(MOCK_IMAGE, mockStoreTenant()),
      MOCK_STORE_URL,
    );

    expect(url.searchParams.get('url')).toBe(MOCK_STORE_URL);
  });
});
