import {
  LOCALE_ISO_CODES,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TTenantReadOptions } from '@shinefold/service/shared/types/tenant/tenant-read-options';

export type TLocaleQueryParams = {
  locale: TLocaleIsoCode;
  defaultLocale: TLocaleIsoCode;
};

export function buildLocaleQueryParams({
  locale,
  defaultLocale = LOCALE_ISO_CODES.EN,
}: TTenantReadOptions): TLocaleQueryParams {
  return { locale: locale ?? defaultLocale, defaultLocale };
}
