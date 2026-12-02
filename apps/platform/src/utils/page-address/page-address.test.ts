import { MOCK_SITE_ADDRESS } from '@platform/testing/content-editor/fixtures';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';

import { pageAddress } from './page-address';

const MOCK_SLUG = 'pricing-explained';

describe(pageAddress, () => {
  it('joins the site address, the page kind’s path and the slug', () => {
    expect(pageAddress(MOCK_SITE_ADDRESS, POST_PAGE_TYPE, MOCK_SLUG)).toBe(
      `${MOCK_SITE_ADDRESS}/blog/${MOCK_SLUG}`,
    );
  });

  it('gives the prefix alone for an empty slug', () => {
    expect(pageAddress(MOCK_SITE_ADDRESS, 'page_topic', '')).toBe(
      `${MOCK_SITE_ADDRESS}/topics/`,
    );
  });

  it('puts a page kind without its own prefix at the site’s root', () => {
    expect(pageAddress(MOCK_SITE_ADDRESS, undefined, MOCK_SLUG)).toBe(
      `${MOCK_SITE_ADDRESS}/${MOCK_SLUG}`,
    );
  });
});
