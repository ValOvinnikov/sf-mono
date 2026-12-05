import {
  FOOTER_LINK_GROUP_HEADING_FIELD,
  FOOTER_LINK_GROUP_LINKS_FIELD,
} from '@shinefold/config/content-model/fields';
import type {
  CookieSettingsItem,
  FooterLinkGroup,
  Settings_footer,
  SocialProfile,
} from '@shinefold/config/content-model/generated/content-types';

export const FOOTER_GROUPS_FIELD: keyof Settings_footer = 'groups';

export const FOOTER_SOCIAL_FIELD: keyof Settings_footer = 'social';

export const FOOTER_FINE_PRINT_FIELD: keyof Settings_footer = 'finePrint';

export const FOOTER_ABOUT_FIELDS: readonly (keyof Settings_footer)[] = [
  'about',
  'address',
  'copyrightName',
];

export const FOOTER_SWITCH_FIELDS: readonly (keyof Settings_footer)[] = [
  'showLanguageSwitcher',
  'showRssFeed',
];

export const LINK_GROUP_TYPE: FooterLinkGroup['_type'] = 'footerLinkGroup';

export const LINK_GROUP_HEADING_FIELD: keyof FooterLinkGroup =
  FOOTER_LINK_GROUP_HEADING_FIELD;

export const LINK_GROUP_LINKS_FIELD: keyof FooterLinkGroup =
  FOOTER_LINK_GROUP_LINKS_FIELD;

export const SOCIAL_PROFILE_TYPE: SocialProfile['_type'] = 'socialProfile';

export const SOCIAL_PLATFORM_FIELD: keyof SocialProfile = 'platform';

export const COOKIE_SETTINGS_ITEM_TYPE: CookieSettingsItem['_type'] =
  'cookieSettingsItem';
