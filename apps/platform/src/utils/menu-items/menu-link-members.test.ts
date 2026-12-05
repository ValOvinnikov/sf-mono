import {
  MOCK_FINE_PRINT_KEY,
  MOCK_FINE_PRINT_LINK_ID,
  MOCK_GROUP_KEY,
  MOCK_GROUP_LINK_ID,
  MOCK_GROUP_LINK_KEY,
  MOCK_SOCIAL_KEY,
  MOCK_SOCIAL_LINK_ID,
  mockFooterDocument,
} from '@platform/testing/content-editor/footer-fixtures';
import {
  MOCK_HEADER_LINK_ID,
  MOCK_MENU_ITEM_KEY,
  MOCK_MENU_LINK_ID,
  MOCK_SUB_ITEM_KEY,
  MOCK_SUB_LINK_ID,
  mockMenuEntry,
  mockNavigationDocument,
} from '@platform/testing/content-editor/navigation-fixtures';
import { mockReference } from '@platform/testing/content-editor/page-editor-fixtures';

import {
  FOOTER_FINE_PRINT_FIELD,
  FOOTER_GROUPS_FIELD,
  FOOTER_SOCIAL_FIELD,
  LINK_GROUP_LINKS_FIELD,
} from './footer-fields';
import {
  HEADER_ACTION_FIELD,
  MENU_ITEMS_FIELD,
  SUB_ITEMS_FIELD,
} from './menu-items';
import { linkSetMembers } from './menu-link-members';

describe(linkSetMembers, () => {
  it('lists each menu item, sub-item and the header action at its place', () => {
    const itemPrefix = [MENU_ITEMS_FIELD, { _key: MOCK_MENU_ITEM_KEY }];

    expect(linkSetMembers(mockNavigationDocument())).toEqual([
      { id: MOCK_MENU_LINK_ID, prefix: itemPrefix },
      {
        id: MOCK_SUB_LINK_ID,
        prefix: [...itemPrefix, SUB_ITEMS_FIELD, { _key: MOCK_SUB_ITEM_KEY }],
      },
      { id: MOCK_HEADER_LINK_ID, prefix: [HEADER_ACTION_FIELD] },
    ]);
  });

  it('lists a link used twice once, at its first place', () => {
    const document = mockNavigationDocument({
      [MENU_ITEMS_FIELD]: [mockMenuEntry()],
      [HEADER_ACTION_FIELD]: mockReference(MOCK_MENU_LINK_ID),
    });

    expect(linkSetMembers(document)).toEqual([
      {
        id: MOCK_MENU_LINK_ID,
        prefix: [MENU_ITEMS_FIELD, { _key: MOCK_MENU_ITEM_KEY }],
      },
    ]);
  });

  it('lists each footer link at its place in the groups, profiles and small print', () => {
    expect(linkSetMembers(mockFooterDocument())).toEqual([
      {
        id: MOCK_GROUP_LINK_ID,
        prefix: [
          FOOTER_GROUPS_FIELD,
          { _key: MOCK_GROUP_KEY },
          LINK_GROUP_LINKS_FIELD,
          { _key: MOCK_GROUP_LINK_KEY },
        ],
      },
      {
        id: MOCK_SOCIAL_LINK_ID,
        prefix: [FOOTER_SOCIAL_FIELD, { _key: MOCK_SOCIAL_KEY }],
      },
      {
        id: MOCK_FINE_PRINT_LINK_ID,
        prefix: [FOOTER_FINE_PRINT_FIELD, { _key: MOCK_FINE_PRINT_KEY }],
      },
    ]);
  });
});
