import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { routes } from '@shinefold/config/routes';

import { landingPageAddresses } from './landing-page-addresses';

const MOCK_PARENT_SLUG = 'about';
const MOCK_CHILD_SLUG = 'team';
const MOCK_NESTED_PATH = `${MOCK_PARENT_SLUG}/${MOCK_CHILD_SLUG}`;

describe(landingPageAddresses, () => {
  it('nests each page under its parent within the given language', () => {
    const parent = mockPageListRow({
      language: LOCALE_ISO_CODES.DE,
      slug: MOCK_PARENT_SLUG,
    });
    const child = mockPageListRow({
      language: LOCALE_ISO_CODES.DE,
      parentId: parent.id,
      slug: MOCK_CHILD_SLUG,
    });

    expect(landingPageAddresses([parent, child], LOCALE_ISO_CODES.DE)).toEqual({
      [parent.id]: routes.landingPage(MOCK_PARENT_SLUG),
      [child.id]: routes.landingPage(MOCK_NESTED_PATH),
    });
  });

  it('leaves out pages in other languages and pages without a slug', () => {
    const rows = [
      mockPageListRow({ language: LOCALE_ISO_CODES.EN }),
      mockPageListRow({ language: LOCALE_ISO_CODES.DE, slug: undefined }),
    ];

    expect(landingPageAddresses(rows, LOCALE_ISO_CODES.DE)).toEqual({});
  });

  it('gives a page whose parent is in another language its own address', () => {
    const child = mockPageListRow({
      language: LOCALE_ISO_CODES.DE,
      parentId: mockPageId(),
      slug: MOCK_CHILD_SLUG,
    });

    expect(landingPageAddresses([child], LOCALE_ISO_CODES.DE)).toEqual({
      [child.id]: routes.landingPage(MOCK_CHILD_SLUG),
    });
  });
});
