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
  HEADER_ACTION_FIELD,
  MENU_ITEMS_FIELD,
  SUB_ITEMS_FIELD,
} from './menu-items';
import { menuLinkMembers } from './menu-link-members';

describe(menuLinkMembers, () => {
  it('lists each menu item, sub-item and the header action at its place', () => {
    const itemPrefix = [MENU_ITEMS_FIELD, { _key: MOCK_MENU_ITEM_KEY }];

    expect(menuLinkMembers(mockNavigationDocument())).toEqual([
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

    expect(menuLinkMembers(document)).toEqual([
      {
        id: MOCK_MENU_LINK_ID,
        prefix: [MENU_ITEMS_FIELD, { _key: MOCK_MENU_ITEM_KEY }],
      },
    ]);
  });
});
