import {
  MOCK_MENU_ITEM_KEY,
  MOCK_MENU_LINK_ID,
  MOCK_SUB_ITEM_KEY,
  MOCK_SUB_LINK_ID,
  mockMenuEntry,
  mockMenuItemWithSubItems,
} from '@platform/testing/content-editor/navigation-fixtures';
import { mockReference } from '@platform/testing/content-editor/page-editor-fixtures';
import { LINK_LABEL_FIELD } from '@platform/utils/link-document-type/link-document-type';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';

import {
  HEADER_ACTION_FIELD,
  MENU_ITEM_WITH_SUB_ITEMS_TYPE,
  MENU_LINK_FIELD,
  readMenuItems,
  splitMenuEntryReveal,
  SUB_ITEMS_FIELD,
  subItemMembersOf,
  toHeaderActionEntries,
  withSubItems,
} from './menu-items';

describe(readMenuItems, () => {
  it('reads sub-items only from an item that can hold them', () => {
    expect(
      readMenuItems([mockMenuItemWithSubItems(), mockMenuEntry()]),
    ).toEqual([
      {
        key: MOCK_MENU_ITEM_KEY,
        type: MENU_ITEM_WITH_SUB_ITEMS_TYPE,
        linkId: MOCK_MENU_LINK_ID,
        subItems: [
          {
            key: MOCK_SUB_ITEM_KEY,
            type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
            linkId: MOCK_SUB_LINK_ID,
          },
        ],
      },
      {
        key: MOCK_MENU_ITEM_KEY,
        type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
        linkId: MOCK_MENU_LINK_ID,
        subItems: undefined,
      },
    ]);
  });
});

describe(withSubItems, () => {
  it('turns a plain item into one with sub-items, keeping its key', () => {
    const subItem = mockMenuEntry(MOCK_SUB_LINK_ID, MOCK_SUB_ITEM_KEY);

    expect(withSubItems(mockMenuEntry(), [subItem])).toEqual({
      ...mockMenuEntry(),
      _type: MENU_ITEM_WITH_SUB_ITEMS_TYPE,
      [SUB_ITEMS_FIELD]: [subItem],
    });
  });

  it('turns an item back into a plain one when its last sub-item goes', () => {
    expect(withSubItems(mockMenuItemWithSubItems(), [])).toEqual(
      mockMenuEntry(),
    );
  });
});

describe(subItemMembersOf, () => {
  it('reads the sub-items of the item with the key', () => {
    expect(
      subItemMembersOf([mockMenuItemWithSubItems()], MOCK_MENU_ITEM_KEY),
    ).toEqual([mockMenuEntry(MOCK_SUB_LINK_ID, MOCK_SUB_ITEM_KEY)]);
  });
});

describe(toHeaderActionEntries, () => {
  it('shows a header action as a single entry keyed by its field', () => {
    expect(toHeaderActionEntries(mockReference(MOCK_MENU_LINK_ID))).toEqual([
      {
        _key: HEADER_ACTION_FIELD,
        _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
        [MENU_LINK_FIELD]: mockReference(MOCK_MENU_LINK_ID),
      },
    ]);
  });

  it('shows no entry when there is no header action', () => {
    expect(toHeaderActionEntries(undefined)).toEqual([]);
  });
});

describe(splitMenuEntryReveal, () => {
  it.each([
    {
      name: 'sends a path inside the link to the link form',
      path: [MENU_LINK_FIELD, LINK_LABEL_FIELD],
    },
    {
      name: 'sends a path inside the linked document to the link form as is',
      path: [LINK_LABEL_FIELD],
    },
  ])('$name', ({ path }) => {
    expect(splitMenuEntryReveal(path)).toEqual({
      link: [LINK_LABEL_FIELD],
      subItems: undefined,
    });
  });

  it('sends a sub-item path to the list under the item', () => {
    const subItemPath = [{ _key: MOCK_SUB_ITEM_KEY }, LINK_LABEL_FIELD];

    expect(splitMenuEntryReveal([SUB_ITEMS_FIELD, ...subItemPath])).toEqual({
      link: undefined,
      subItems: subItemPath,
    });
  });
});
