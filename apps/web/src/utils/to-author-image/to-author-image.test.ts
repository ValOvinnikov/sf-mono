import { mockStoreTenant } from '@shinefold/service/testing/store/fixtures';
import { mockSanityImage } from '@web/testing/modules/hero/fixtures';
import { SANITY_CDN_HOST } from '@web/testing/shared/sanity-image/constants';
import { mockStoreImageUrl } from '@web/testing/shared/store-image/fixtures';
import { MOCK_TENANT_SANITY_CONTEXT } from '@web/testing/shared/tenant/fixtures';

import { toAuthorImage } from './to-author-image';

const MOCK_STORE_URL = mockStoreImageUrl('avatar.jpg');
const MOCK_HOTSPOT = { x: 0.4, y: 0.1, width: 1, height: 1 };
const MOCK_IMAGE = mockSanityImage({
  url: MOCK_STORE_URL,
  hotspot: MOCK_HOTSPOT,
});

describe(toAuthorImage, () => {
  describe('for a Sanity tenant', () => {
    const { imageUrl, imageFocalPoint } = toAuthorImage(
      MOCK_IMAGE,
      MOCK_TENANT_SANITY_CONTEXT,
    );

    it("builds the avatar on the tenant's own CDN project", () => {
      const url = new URL(imageUrl);

      expect(url.host).toBe(SANITY_CDN_HOST);
      expect(url.pathname).toContain(MOCK_TENANT_SANITY_CONTEXT.projectId);
    });

    it('leaves the focal point to the CDN crop', () => {
      expect(imageFocalPoint).toBeUndefined();
    });
  });

  describe('for a store tenant', () => {
    const { imageUrl, imageFocalPoint } = toAuthorImage(
      MOCK_IMAGE,
      mockStoreTenant(),
    );

    it('builds the avatar through the optimizer over the stored file', () => {
      const url = new URL(imageUrl, MOCK_STORE_URL);

      expect(url.searchParams.get('url')).toBe(MOCK_STORE_URL);
    });

    it("keeps the image's focal point", () => {
      expect(imageFocalPoint).toEqual(MOCK_HOTSPOT);
    });
  });
});
