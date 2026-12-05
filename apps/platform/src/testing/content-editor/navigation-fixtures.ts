import { NAVIGATION_TYPE } from '@platform/constants/content-editor';
import { mockReference } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  HEADER_ACTION_FIELD,
  MENU_ITEM_WITH_SUB_ITEMS_TYPE,
  MENU_ITEMS_FIELD,
  MENU_LINK_FIELD,
  SUB_ITEMS_FIELD,
} from '@platform/utils/menu-items/menu-items';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import type { TContentValue } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';

const navigationFaker = createMockFaker(8488);

export const MOCK_MENU_LINK_ID = navigationFaker.string.uuid();
export const MOCK_SUB_LINK_ID = navigationFaker.string.uuid();
export const MOCK_HEADER_LINK_ID = navigationFaker.string.uuid();
export const MOCK_MENU_ITEM_KEY = navigationFaker.string.alphanumeric(12);
export const MOCK_SUB_ITEM_KEY = navigationFaker.string.alphanumeric(12);

export const mockMenuEntry = (
  linkId = MOCK_MENU_LINK_ID,
  key = MOCK_MENU_ITEM_KEY,
): TContentValue => ({
  _key: key,
  _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
  [MENU_LINK_FIELD]: mockReference(linkId),
});

export const mockMenuItemWithSubItems = (
  subItems: TContentValue[] = [
    mockMenuEntry(MOCK_SUB_LINK_ID, MOCK_SUB_ITEM_KEY),
  ],
): TContentValue => ({
  ...mockMenuEntry(),
  _type: MENU_ITEM_WITH_SUB_ITEMS_TYPE,
  [SUB_ITEMS_FIELD]: subItems,
});

export const mockNavigationDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: navigationFaker.string.uuid(),
  _type: NAVIGATION_TYPE,
  [MENU_ITEMS_FIELD]: [mockMenuItemWithSubItems()],
  [HEADER_ACTION_FIELD]: mockReference(MOCK_HEADER_LINK_ID),
  ...overrides,
});
