import type {
  BrandTagline,
  Settings_navigation,
} from '@shinefold/config/content-model/generated/content-types';

export const BRAND_TAGLINE_FIELD: keyof Settings_navigation = 'tagline';

export const LANGUAGE_SWITCHER_FIELD: keyof Settings_navigation =
  'showLanguageSwitcher';

export const BRAND_TAGLINE_ITEMS_FIELD: keyof BrandTagline = 'items';

export const BRAND_TAGLINE_SEPARATOR_FIELD: keyof BrandTagline = 'separator';
