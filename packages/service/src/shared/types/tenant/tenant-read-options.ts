import type {
  TLocaleIsoCode,
  TSanityPerspective,
} from '@shinefold/config/constants';

export type TTenantReadOptions = {
  locale?: TLocaleIsoCode;
  defaultLocale?: TLocaleIsoCode;
  perspective?: TSanityPerspective;
};
