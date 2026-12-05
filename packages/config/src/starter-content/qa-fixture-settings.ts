import {
  LOCALE_ISO_CODES,
  QA_FIXTURE,
  SITE_TYPE,
  type TLocaleIsoCode,
  type TQaFixture,
} from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

import type { TStarterSiteType } from './starter-content';

type TQaFixtureSettings = {
  locale: TLocaleIsoCode;
  siteType: TStarterSiteType;
  hasEveryModule: boolean;
  hasGrowthModulePage: boolean;
  hasHomeNewsletter: boolean;
  homeTranslationLocale: TMaybeUndefined<TLocaleIsoCode>;
};

export const QA_FIXTURE_SETTINGS: Record<TQaFixture, TQaFixtureSettings> = {
  [QA_FIXTURE.GROWTH_EN]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: true,
    hasGrowthModulePage: false,
    hasHomeNewsletter: false,
    homeTranslationLocale: LOCALE_ISO_CODES.NL,
  },
  [QA_FIXTURE.GROWTH_NL]: {
    locale: LOCALE_ISO_CODES.NL,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: true,
    hasGrowthModulePage: false,
    hasHomeNewsletter: false,
    homeTranslationLocale: undefined,
  },
  [QA_FIXTURE.FREE]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: false,
    hasGrowthModulePage: true,
    hasHomeNewsletter: false,
    homeTranslationLocale: undefined,
  },
  [QA_FIXTURE.DOCS]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.DOCS,
    hasEveryModule: false,
    hasGrowthModulePage: false,
    hasHomeNewsletter: false,
    homeTranslationLocale: undefined,
  },
  [QA_FIXTURE.SCRATCH]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: false,
    hasGrowthModulePage: false,
    hasHomeNewsletter: true,
    homeTranslationLocale: undefined,
  },
};

export function qaFixtureLiveLocales(
  fixture: TQaFixture,
): [TLocaleIsoCode, ...TLocaleIsoCode[]] {
  const { locale, homeTranslationLocale } = QA_FIXTURE_SETTINGS[fixture];

  return homeTranslationLocale ? [locale, homeTranslationLocale] : [locale];
}
