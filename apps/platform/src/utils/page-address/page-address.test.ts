import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import {
  MOCK_POST_PREFIX,
  MOCK_POST_SLUG,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_PARENT_PAGE_ADDRESS } from '@platform/testing/content-editor/page-editor-fixtures';
import { MOCK_TENANT_DOMAIN } from '@platform/testing/tenants/tenant-identity';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';

import { pageAddress } from './page-address';

describe(pageAddress, () => {
  it.each([
    [
      'a slug',
      POST_PAGE_TYPE,
      MOCK_POST_SLUG,
      `${MOCK_POST_PREFIX}${MOCK_POST_SLUG}`,
    ],
    ['an empty slug', POST_PAGE_TYPE, '', MOCK_POST_PREFIX],
    ['a page kind without a slug', undefined, MOCK_POST_SLUG, undefined],
  ])('gives the full address for %s', (_label, pageType, slug, expected) => {
    expect(pageAddress(MOCK_TENANT_DOMAIN, pageType, slug)).toBe(expected);
  });

  it('puts the parent page’s address before the slug', () => {
    expect(
      pageAddress(
        MOCK_TENANT_DOMAIN,
        ADDED_PAGE_TYPE,
        MOCK_POST_SLUG,
        MOCK_PARENT_PAGE_ADDRESS,
      ),
    ).toBe(
      `${MOCK_TENANT_DOMAIN}${MOCK_PARENT_PAGE_ADDRESS}/${MOCK_POST_SLUG}`,
    );
  });
});
