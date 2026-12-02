import {
  buildGrowthLayer,
  buildQaFixtureDocuments,
  buildStarterDocuments,
} from '@shinefold/config/starter-content';
import { MOCK_PUBLISHED_AT } from '@shinefold/config/testing/starter-published-at';
import { isString } from '@shinefold/utils/primitives';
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
import {
  MODULES_FIELD,
  readMembers,
  type TContentModelContext,
  type TContentValue,
} from '@shinefold/config/content-model';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';

import { mockContentModelContext } from './content-model-context';

type TFixtureDocument = TContentValue & { _type: string };

type TFixtureDocumentCase = {
  case: string;
  documents: readonly TFixtureDocument[];
  context: TContentModelContext;
};

const MOCK_SITE_NAME = 'Fixture Site';

const HOME_TEMPLATE_TYPE = 'template_home';

const toEntitledContext = (defaultLanguage: TLocaleIsoCode) =>
  mockContentModelContext({
    defaultLanguage,
    liveLanguages: [defaultLanguage],
    entitledModulePacks: values(MODULE_PACK),
    enabledCapabilities: values(CAPABILITY),
    canLinkPlatformPlans: true,
  });

const isLocaleValue = (value: unknown): value is TLocaleIsoCode =>
  isString(value) && isLocaleIsoCode(value);

const toDocumentLanguage = (documents: readonly TFixtureDocument[]) =>
  documents.map(({ language }) => language).find(isLocaleValue);

const withHomeSlots = (
  documents: readonly TFixtureDocument[],
  slots: readonly unknown[],
): TFixtureDocument[] =>
  documents.map((document) =>
    document._type === HOME_TEMPLATE_TYPE
      ? {
          ...document,
          [MODULES_FIELD]: [...readMembers(document[MODULES_FIELD]), ...slots],
        }
      : document,
  );

const toStarterDocuments = (siteType: TSiteType, locale: TLocaleIsoCode) => {
  const starter = buildStarterDocuments({
    siteType,
    locale,
    siteName: MOCK_SITE_NAME,
    publishedAt: MOCK_PUBLISHED_AT,
  });
  const layer = buildGrowthLayer({
    siteType,
    locale,
    placeholderImages: MOCK_PLACEHOLDER_IMAGES,
  });

  return layer
    ? [
        ...withHomeSlots(
          starter,
          layer.homeSlots.map(({ slot }) => slot),
        ),
        ...layer.documents,
      ]
    : starter;
};

const starterCases = (): TFixtureDocumentCase[] =>
  values(SITE_TYPE).flatMap((siteType) =>
    values(LOCALE_ISO_CODES).map((locale) => ({
      case: `${siteType} in ${locale}`,
      documents: toStarterDocuments(siteType, locale),
      context: toEntitledContext(locale),
    })),
  );

const qaCases = (): TFixtureDocumentCase[] =>
  values(QA_FIXTURE).map((fixture) => {
    const documents: readonly TFixtureDocument[] = buildQaFixtureDocuments({
      fixture,
      publishedAt: MOCK_PUBLISHED_AT,
      placeholderImages: MOCK_PLACEHOLDER_IMAGES,
    });

    return {
      case: `the ${fixture} QA fixture`,
      documents,
      context: toEntitledContext(
        toDocumentLanguage(documents) ?? LOCALE_ISO_CODES.EN,
      ),
    };
  });

export const mockFixtureDocumentCases = (): TFixtureDocumentCase[] => [
  ...starterCases(),
  ...qaCases(),
];
