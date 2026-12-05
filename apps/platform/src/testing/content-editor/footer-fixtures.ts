import {
  FOOTER_DOCUMENT_ID,
  FOOTER_TYPE,
} from '@platform/constants/content-editor';
import { mockMenuEntry } from '@platform/testing/content-editor/navigation-fixtures';
import { mockReference } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockSocialProfile } from '@platform/testing/content-editor/social-profile-fixtures';
import {
  COOKIE_SETTINGS_ITEM_TYPE,
  FOOTER_FINE_PRINT_FIELD,
  FOOTER_GROUPS_FIELD,
  FOOTER_SOCIAL_FIELD,
  LINK_GROUP_HEADING_FIELD,
  LINK_GROUP_LINKS_FIELD,
  LINK_GROUP_TYPE,
} from '@platform/utils/menu-items/footer-fields';
import { MENU_LINK_FIELD } from '@platform/utils/menu-items/menu-items';
import type { TContentValue } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';

const footerFaker = createMockFaker(8489);

export const MOCK_GROUP_KEY = footerFaker.string.alphanumeric(12);
export const MOCK_GROUP_LINK_KEY = footerFaker.string.alphanumeric(12);
export const MOCK_GROUP_LINK_ID = footerFaker.string.uuid();
export const MOCK_SOCIAL_KEY = footerFaker.string.alphanumeric(12);
export const MOCK_SOCIAL_LINK_ID = footerFaker.string.uuid();
export const MOCK_FINE_PRINT_KEY = footerFaker.string.alphanumeric(12);
export const MOCK_FINE_PRINT_LINK_ID = footerFaker.string.uuid();
const MOCK_COOKIE_SETTINGS_KEY = footerFaker.string.alphanumeric(12);

const mockLinkGroup = (
  overrides: Partial<TContentValue> = {},
): TContentValue => ({
  _key: MOCK_GROUP_KEY,
  _type: LINK_GROUP_TYPE,
  [LINK_GROUP_HEADING_FIELD]: [],
  [LINK_GROUP_LINKS_FIELD]: [
    mockMenuEntry(MOCK_GROUP_LINK_ID, MOCK_GROUP_LINK_KEY),
  ],
  ...overrides,
});

const mockCookieSettingsItem = (): TContentValue => ({
  _key: MOCK_COOKIE_SETTINGS_KEY,
  _type: COOKIE_SETTINGS_ITEM_TYPE,
});

export const mockFooterDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: FOOTER_DOCUMENT_ID,
  _type: FOOTER_TYPE,
  [FOOTER_GROUPS_FIELD]: [mockLinkGroup()],
  [FOOTER_SOCIAL_FIELD]: [
    mockSocialProfile({
      _key: MOCK_SOCIAL_KEY,
      [MENU_LINK_FIELD]: mockReference(MOCK_SOCIAL_LINK_ID),
    }),
  ],
  [FOOTER_FINE_PRINT_FIELD]: [
    mockMenuEntry(MOCK_FINE_PRINT_LINK_ID, MOCK_FINE_PRINT_KEY),
    mockCookieSettingsItem(),
  ],
  ...overrides,
});
