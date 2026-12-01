import {
  buildGrowthLayer,
  buildQaFixtureDocuments,
  buildStarterDocuments,
  STARTER_PRESET_BY_SITE_TYPE,
  type TQaDocumentUnion,
  type TStarterDocumentUnion,
} from '@shinefold/config/starter-content';
import { isOneOf } from '@shinefold/utils/primitives';
import { keys } from 'remeda';

import {
  LOCALE_ISO_CODES,
  QA_FIXTURE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import type { TContentType } from '@shinefold/config/content-model';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';

type TFixtureDocument = TStarterDocumentUnion | TQaDocumentUnion;

export type TFixtureCase = {
  case: string;
  defaultLanguage: TLocaleIsoCode;
  document: TFixtureDocument;
};

const LOCALES = Object.values(LOCALE_ISO_CODES);
const MOCK_PUBLISHED_AT = '2026-10-21T09:00:00.000Z';

const toCases = (
  source: string,
  defaultLanguage: TLocaleIsoCode,
  documents: readonly TFixtureDocument[],
): TFixtureCase[] =>
  documents.map((document) => ({
    case: `${document._id} in ${source}`,
    defaultLanguage,
    document,
  }));

const starterCases = (): TFixtureCase[] =>
  keys(STARTER_PRESET_BY_SITE_TYPE).flatMap((siteType) =>
    LOCALES.flatMap((locale) =>
      toCases(`${siteType} ${locale}`, locale, [
        ...buildStarterDocuments({
          siteType,
          locale,
          siteName: siteType,
          publishedAt: MOCK_PUBLISHED_AT,
        }),
        ...(buildGrowthLayer({
          siteType,
          locale,
          placeholderImages: MOCK_PLACEHOLDER_IMAGES,
        })?.documents ?? []),
      ]),
    ),
  );

const toFixtureLanguage = (
  documents: readonly TFixtureDocument[],
): TLocaleIsoCode => {
  const language = documents
    .map((document) => ('language' in document ? document.language : null))
    .find((value) => isOneOf(LOCALES, value));

  return language ?? LOCALE_ISO_CODES.EN;
};

const qaCases = (): TFixtureCase[] =>
  Object.values(QA_FIXTURE).flatMap((fixture) => {
    const documents = buildQaFixtureDocuments({
      fixture,
      publishedAt: MOCK_PUBLISHED_AT,
      placeholderImages: MOCK_PLACEHOLDER_IMAGES,
    });

    return toCases(fixture, toFixtureLanguage(documents), documents);
  });

export const fixtureDocumentCasesOf = (
  types: readonly TContentType[],
): TFixtureCase[] => {
  const names = new Set(types.map(({ name }) => name));

  return [...starterCases(), ...qaCases()].filter(({ document }) =>
    names.has(document._type),
  );
};
