import {
  MOCK_LINK_LABEL,
  mockLinkDocument,
  mockLocalizedString,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_MENU_LINK_ID,
  MOCK_SUB_LINK_ID,
} from '@platform/testing/content-editor/navigation-fixtures';
import {
  MOCK_PAGE_TITLE,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import {
  INTERNAL_REFERENCE_FIELD,
  LINK_TYPE_FIELD,
} from '@platform/utils/link-document-type/link-document-type';
import { LINK_TYPE, LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { MENU_LINK_DESTINATION, menuLinkRow } from './menu-link-row';

const PAGES = {
  [MOCK_SUB_LINK_ID]: mockReferenceCandidate({
    id: MOCK_SUB_LINK_ID,
    title: MOCK_PAGE_TITLE,
  }),
};

const rowOf = (overrides: Parameters<typeof mockLinkDocument>[0]) =>
  menuLinkRow(mockLinkDocument(overrides), PAGES, LOCALE_ISO_CODES.EN);

describe(menuLinkRow, () => {
  it('names the page an internal link goes to', () => {
    expect(
      rowOf({ [INTERNAL_REFERENCE_FIELD]: mockReference(MOCK_SUB_LINK_ID) }),
    ).toEqual({
      label: MOCK_LINK_LABEL,
      destination: {
        kind: MENU_LINK_DESTINATION.SITE_PAGE,
        pageTitle: MOCK_PAGE_TITLE,
      },
    });
  });

  it('flags a page that is no longer there', () => {
    expect(
      rowOf({ [INTERNAL_REFERENCE_FIELD]: mockReference(MOCK_MENU_LINK_ID) })
        .destination,
    ).toEqual({ kind: MENU_LINK_DESTINATION.DELETED_PAGE });
  });

  it('shows a web address for an external link', () => {
    expect(
      rowOf({ [LINK_TYPE_FIELD]: LINK_TYPE.EXTERNAL }).destination,
    ).toEqual({ kind: MENU_LINK_DESTINATION.WEB_ADDRESS });
  });

  it('has no label or destination before the link is filled in', () => {
    expect(
      rowOf({ label: mockLocalizedString(''), [LINK_TYPE_FIELD]: undefined }),
    ).toEqual({
      label: undefined,
      destination: { kind: MENU_LINK_DESTINATION.NOT_SET },
    });
  });

  it('has no label or destination for a link not loaded yet', () => {
    expect(menuLinkRow(undefined, PAGES, LOCALE_ISO_CODES.EN)).toEqual({
      label: undefined,
      destination: { kind: MENU_LINK_DESTINATION.NOT_SET },
    });
  });
});
