import {
  buildGrowthLayer,
  buildQaFixtureDocuments,
  buildStarterDocuments,
} from '@shinefold/config/starter-content';
import { isString } from '@shinefold/utils/primitives';

import {
  CAPABILITY,
  LOCALE_ISO_CODES,
  MODULE_PACK,
  QA_FIXTURE,
  SITE_TYPE,
  type TLocaleIsoCode,
  type TSiteType,
} from '@shinefold/config/constants';
import {
  readMembers,
  validateContentDocument,
  type TContentModelContext,
  type TContentValue,
} from '@shinefold/config/content-model';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';

import { mockContentModelContext } from './content-model-context';

type TFixtureDocument = TContentValue & { _id: string; _type: string };

type TFixtureSet = {
  name: string;
  locale: TLocaleIsoCode;
  documents: TFixtureDocument[];
};

const MOCK_FIXTURE_PUBLISHED_AT = '2026-12-01T09:00:00.000Z';

const HOME_TEMPLATE_TYPE = 'template_home';

const LOCALES = Object.values(LOCALE_ISO_CODES);

const withGrowthLayer = (
  siteType: TSiteType,
  locale: TLocaleIsoCode,
  documents: TFixtureDocument[],
): TFixtureDocument[] => {
  const layer = buildGrowthLayer({
    siteType,
    locale,
    placeholderImages: MOCK_PLACEHOLDER_IMAGES,
  });

  if (!layer) {
    return documents;
  }

  const slots = layer.homeSlots.map(({ slot }) => slot);

  return [
    ...documents.map((document) =>
      document._type === HOME_TEMPLATE_TYPE
        ? {
            ...document,
            modules: [...readMembers(document['modules']), ...slots],
          }
        : document,
    ),
    ...layer.documents,
  ];
};

const starterSets = (): TFixtureSet[] =>
  Object.values(SITE_TYPE).flatMap((siteType) =>
    LOCALES.map((locale) => ({
      name: siteType,
      locale,
      documents: withGrowthLayer(
        siteType,
        locale,
        buildStarterDocuments({
          siteType,
          siteName: siteType,
          locale,
          publishedAt: MOCK_FIXTURE_PUBLISHED_AT,
        }),
      ),
    })),
  );

const languageOf = (documents: readonly TFixtureDocument[]): TLocaleIsoCode =>
  documents
    .map(({ language }) => language)
    .find((language): language is TLocaleIsoCode => isString(language)) ??
  LOCALE_ISO_CODES.EN;

const qaSets = (): TFixtureSet[] =>
  Object.values(QA_FIXTURE).map((fixture) => {
    const documents = buildQaFixtureDocuments({
      fixture,
      publishedAt: MOCK_FIXTURE_PUBLISHED_AT,
      placeholderImages: MOCK_PLACEHOLDER_IMAGES,
    });

    return { name: fixture, locale: languageOf(documents), documents };
  });

export const listStarterAndQaFixtureSets = (): TFixtureSet[] => [
  ...starterSets(),
  ...qaSets(),
];

const mockEntitledContext = (locale: TLocaleIsoCode): TContentModelContext =>
  mockContentModelContext({
    defaultLanguage: locale,
    liveLanguages: [locale],
    entitledModulePacks: Object.values(MODULE_PACK),
    enabledCapabilities: Object.values(CAPABILITY),
  });

export const findFixtureProblems = (
  { locale, documents }: TFixtureSet,
  typeNames: readonly string[],
) =>
  documents
    .filter(({ _type }) => typeNames.includes(_type))
    .flatMap((document) =>
      validateContentDocument(document, mockEntitledContext(locale)).map(
        (problem) => ({ id: document._id, ...problem }),
      ),
    );
