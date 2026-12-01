import { faker } from '@faker-js/faker';
import {
  buildGrowthLayer,
  buildQaFixtureDocuments,
  buildStarterDocuments,
} from '@shinefold/config/starter-content';
import { isPlainObject } from '@shinefold/utils/primitives';
import { values } from 'remeda';

import {
  LOCALE_ISO_CODES,
  QA_FIXTURE,
  SITE_TYPE,
  type TLocaleIsoCode,
  type TQaFixture,
  type TSiteType,
} from '@shinefold/config/constants';
import type { TContentValue } from '@shinefold/config/content-model';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';

import { mockContentModelContext } from './content-model-context';

export type TSeededDataset = {
  name: string;
  defaultLanguage: TLocaleIsoCode;
  documents: readonly TContentValue[];
};

const MOCK_SITE_NAME = faker.company.name();
const MOCK_PUBLISHED_AT = faker.date.past().toISOString();

const buildStarterDataset = (
  siteType: TSiteType,
  locale: TLocaleIsoCode,
): TSeededDataset => {
  const growth = buildGrowthLayer({
    siteType,
    locale,
    placeholderImages: MOCK_PLACEHOLDER_IMAGES,
  });

  return {
    name: `${siteType} ${locale}`,
    defaultLanguage: locale,
    documents: [
      ...buildStarterDocuments({
        siteType,
        locale,
        siteName: MOCK_SITE_NAME,
        publishedAt: MOCK_PUBLISHED_AT,
      }),
      ...(growth?.documents ?? []),
      ...(growth?.homeSlots.map(({ slot }) => slot) ?? []),
    ],
  };
};

const buildQaDataset = (fixture: TQaFixture): TSeededDataset => ({
  name: fixture,
  defaultLanguage:
    fixture === QA_FIXTURE.GROWTH_NL
      ? LOCALE_ISO_CODES.NL
      : LOCALE_ISO_CODES.EN,
  documents: buildQaFixtureDocuments({
    fixture,
    publishedAt: MOCK_PUBLISHED_AT,
    placeholderImages: MOCK_PLACEHOLDER_IMAGES,
  }),
});

export const buildSeededDatasets = (): readonly TSeededDataset[] => [
  ...Object.values(SITE_TYPE).flatMap((siteType) =>
    Object.values(LOCALE_ISO_CODES).map((locale) =>
      buildStarterDataset(siteType, locale),
    ),
  ),
  ...Object.values(QA_FIXTURE).map(buildQaDataset),
];

export const collectNestedObjects = (value: unknown): TContentValue[] => {
  if (Array.isArray(value)) {
    return value.flatMap(collectNestedObjects);
  }

  return isPlainObject(value)
    ? [value, ...values(value).flatMap(collectNestedObjects)]
    : [];
};

export const mockSeededContext = ({ defaultLanguage }: TSeededDataset) =>
  mockContentModelContext({
    defaultLanguage,
    liveLanguages: [defaultLanguage],
  });
