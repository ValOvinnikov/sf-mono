import {
  LOCALE_ISO_CODES,
  QA_FIXTURE,
  SITE_TYPE,
  type TLocaleIsoCode,
  type TQaFixture,
} from '@shinefold/config/constants';

import type { TStarterSiteType } from './starter-content';

type TQaFixtureSettings = {
  locale: TLocaleIsoCode;
  siteType: TStarterSiteType;
  hasEveryModule: boolean;
  hasGrowthModulePage: boolean;
  hasHomeNewsletter: boolean;
};

export const QA_FIXTURE_SETTINGS: Record<TQaFixture, TQaFixtureSettings> = {
  [QA_FIXTURE.GROWTH_EN]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: true,
    hasGrowthModulePage: false,
    hasHomeNewsletter: false,
  },
  [QA_FIXTURE.GROWTH_NL]: {
    locale: LOCALE_ISO_CODES.NL,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: true,
    hasGrowthModulePage: false,
    hasHomeNewsletter: false,
  },
  [QA_FIXTURE.FREE]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: false,
    hasGrowthModulePage: true,
    hasHomeNewsletter: false,
  },
  [QA_FIXTURE.DOCS]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.DOCS,
    hasEveryModule: false,
    hasGrowthModulePage: false,
    hasHomeNewsletter: false,
  },
  [QA_FIXTURE.SCRATCH]: {
    locale: LOCALE_ISO_CODES.EN,
    siteType: SITE_TYPE.BLOG,
    hasEveryModule: false,
    hasGrowthModulePage: false,
    hasHomeNewsletter: true,
  },
};
