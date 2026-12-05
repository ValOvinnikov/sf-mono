import { MENU_LINK_DESTINATION } from '@platform/constants/menu-items';
import {
  MOCK_LINK_LABEL,
  mockLinkDocument,
  mockLocalizedString,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_PAGE_TITLE,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import {
  INTERNAL_REFERENCE_FIELD,
  LINK_TYPE_FIELD,
} from '@platform/utils/link-document-type/link-document-type';
import { LINK_TYPE, LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { menuLinkRow } from './menu-link-row';

const MOCK_PAGE_ID = mockPageId();
const MOCK_DELETED_PAGE_ID = mockPageId();

const MOCK_PAGES = {
  [MOCK_PAGE_ID]: mockReferenceCandidate({
    id: MOCK_PAGE_ID,
    title: MOCK_PAGE_TITLE,
  }),
};

const rowOf = (overrides: Parameters<typeof mockLinkDocument>[0]) =>
  menuLinkRow(mockLinkDocument(overrides), MOCK_PAGES, LOCALE_ISO_CODES.EN);

describe(menuLinkRow, () => {
  it('names the page an internal link goes to', () => {
    expect(
      rowOf({ [INTERNAL_REFERENCE_FIELD]: mockReference(MOCK_PAGE_ID) }),
    ).toEqual({
      label: MOCK_LINK_LABEL,
      destination: {
        kind: MENU_LINK_DESTINATION.SITE_PAGE,
        pageTitle: MOCK_PAGE_TITLE,
      },
    });
  });

  it.each([
    {
      name: 'flags a page that is no longer there',
      link: { [INTERNAL_REFERENCE_FIELD]: mockReference(MOCK_DELETED_PAGE_ID) },
      kind: MENU_LINK_DESTINATION.DELETED_PAGE,
    },
    {
      name: 'shows a web address for an external link',
      link: { [LINK_TYPE_FIELD]: LINK_TYPE.EXTERNAL },
      kind: MENU_LINK_DESTINATION.WEB_ADDRESS,
    },
  ])('$name', ({ link, kind }) => {
    expect(rowOf(link).destination).toEqual({ kind });
  });

  it.each([
    {
      name: 'before the link is filled in',
      link: mockLinkDocument({
        label: mockLocalizedString(''),
        [LINK_TYPE_FIELD]: undefined,
      }),
    },
    { name: 'for a link not loaded yet', link: undefined },
  ])('has no label or destination $name', ({ link }) => {
    expect(menuLinkRow(link, MOCK_PAGES, LOCALE_ISO_CODES.EN)).toEqual({
      label: undefined,
      destination: { kind: MENU_LINK_DESTINATION.NOT_SET },
    });
  });
});
