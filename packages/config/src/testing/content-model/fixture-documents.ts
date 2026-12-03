import {
  buildGrowthLayer,
  buildQaFixtureDocuments,
  buildStarterDocuments,
} from '@shinefold/config/starter-content';
import { MOCK_PUBLISHED_AT } from '@shinefold/config/testing/starter-published-at';
import { isNull, isString } from '@shinefold/utils/primitives';
import { values } from 'remeda';

import {
  CAPABILITY,
  isLocaleIsoCode,
  LOCALE_ISO_CODES,
  MODULE_PACK,
  QA_FIXTURE,
  SITE_TYPE,
  type TLocaleIsoCode,
  type TSiteType,
} from '@shinefold/config/constants';
import type { TContentModelContext } from '@shinefold/config/content-model';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';
import type { TContentDocument } from '@shinefold/config/types';

import { mockContentModelContext } from './content-model-context';

export type TFixtureDocumentCase = {
  case: string;
  documents: readonly TContentDocument[];
  context: TContentModelContext;
};

const MOCK_SITE_NAME = 'Fixture Site';
const HOME_TEMPLATE_TYPE = 'template_home';

const toEntitledCase = (
  title: string,
  documents: readonly TContentDocument[],
  defaultLanguage: TLocaleIsoCode,
): TFixtureDocumentCase => ({
  case: title,
  documents,
  context: mockContentModelContext({
    defaultLanguage,
    liveLanguages: [defaultLanguage],
    entitledModulePacks: values(MODULE_PACK),
    enabledCapabilities: values(CAPABILITY),
    canLinkPlatformPlans: true,
    documents,
  }),
});

const isLocaleValue = (value: unknown): value is TLocaleIsoCode =>
  isString(value) && isLocaleIsoCode(value);

const toDocumentLanguage = (documents: readonly TContentDocument[]) =>
  documents.map(({ language }) => language).find(isLocaleValue);

export const mockStarterSiteDocuments = (
  siteType: TSiteType,
  locale: TLocaleIsoCode,
) =>
  buildStarterDocuments({
    siteType,
    locale,
    siteName: MOCK_SITE_NAME,
    publishedAt: MOCK_PUBLISHED_AT,
  });

const buildStarterCase = (
  siteType: TSiteType,
  locale: TLocaleIsoCode,
): TFixtureDocumentCase =>
  toEntitledCase(
    `${siteType} in ${locale} without its Growth layer`,
    mockStarterSiteDocuments(siteType, locale),
    locale,
  );

const buildGrowthCases = (
  siteType: TSiteType,
  locale: TLocaleIsoCode,
): TFixtureDocumentCase[] => {
  const growth = buildGrowthLayer({
    siteType,
    locale,
    placeholderImages: MOCK_PLACEHOLDER_IMAGES,
  });
  if (isNull(growth)) return [];

  const growthSlots = growth.homeSlots.map(({ slot }) => slot);
  const starterDocuments = mockStarterSiteDocuments(siteType, locale).map(
    (document) =>
      document._type === HOME_TEMPLATE_TYPE
        ? {
            ...document,
            modules: [...(document.modules ?? []), ...growthSlots],
          }
        : document,
  );

  return [
    toEntitledCase(
      `${siteType} in ${locale} with its Growth layer`,
      [...starterDocuments, ...growth.documents],
      locale,
    ),
  ];
};

const starterCases = (): TFixtureDocumentCase[] =>
  values(SITE_TYPE).flatMap((siteType) =>
    values(LOCALE_ISO_CODES).flatMap((locale) => [
      buildStarterCase(siteType, locale),
      ...buildGrowthCases(siteType, locale),
    ]),
  );

const qaCases = (): TFixtureDocumentCase[] =>
  values(QA_FIXTURE).map((fixture) => {
    const documents: readonly TContentDocument[] = buildQaFixtureDocuments({
      fixture,
      publishedAt: MOCK_PUBLISHED_AT,
      placeholderImages: MOCK_PLACEHOLDER_IMAGES,
    });

    return toEntitledCase(
      `the ${fixture} QA fixture`,
      documents,
      toDocumentLanguage(documents) ?? LOCALE_ISO_CODES.EN,
    );
  });

export const mockFixtureDocumentCases = (): TFixtureDocumentCase[] => [
  ...starterCases(),
  ...qaCases(),
];
