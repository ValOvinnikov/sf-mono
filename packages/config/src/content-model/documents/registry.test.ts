import { faker } from '@faker-js/faker';
import { findContentType } from '@shinefold/config/content-model/registry';
import {
  buildGrowthLayer,
  buildQaFixtureDocuments,
  buildStarterDocuments,
} from '@shinefold/config/starter-content';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';

import {
  CONTENT_RULE,
  LOCALE_ISO_CODES,
  QA_FIXTURE,
  RULE_LEVEL,
  SITE_TYPE,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import {
  buildNewDocument,
  validateContentDocument,
} from '@shinefold/config/content-model';
import { MOCK_PLACEHOLDER_IMAGES } from '@shinefold/config/testing/placeholder-images';

import { redirectType } from './redirect/redirect';
import { documentContentTypes } from './registry';
import { siteSettingsType } from './settings/site-settings';

faker.seed(8374);

const MOCK_PUBLISHED_AT = '2026-12-01T09:00:00.000Z';
const MOCK_SITE_NAME = faker.company.name();

type TFixtureDocument = { _type: string; _id: string };

const DESCRIBED_TYPES = new Set(documentContentTypes.map(({ name }) => name));

const toCases = (
  documents: readonly TFixtureDocument[],
  language: TLocaleIsoCode,
  source: string,
) =>
  documents
    .filter(({ _type }) => DESCRIBED_TYPES.has(_type))
    .map((document) => ({
      source,
      language,
      _id: document._id,
      document,
    }));

const starterCases = Object.values(SITE_TYPE).flatMap((siteType) =>
  Object.values(LOCALE_ISO_CODES).flatMap((locale) => [
    ...toCases(
      buildStarterDocuments({
        siteType,
        siteName: MOCK_SITE_NAME,
        locale,
        publishedAt: MOCK_PUBLISHED_AT,
      }),
      locale,
      `${siteType} starter`,
    ),
    ...toCases(
      buildGrowthLayer({
        siteType,
        locale,
        placeholderImages: MOCK_PLACEHOLDER_IMAGES,
      })?.documents ?? [],
      locale,
      `${siteType} Growth layer`,
    ),
  ]),
);

const qaFixtureCases = Object.values(QA_FIXTURE).flatMap((fixture) => {
  const documents = buildQaFixtureDocuments({
    fixture,
    publishedAt: MOCK_PUBLISHED_AT,
    placeholderImages: MOCK_PLACEHOLDER_IMAGES,
  });
  const language =
    fixture === QA_FIXTURE.GROWTH_NL
      ? LOCALE_ISO_CODES.NL
      : LOCALE_ISO_CODES.EN;

  return toCases(documents, language, `${fixture} QA fixture`);
});

describe('documentContentTypes', () => {
  it.each([...starterCases, ...qaFixtureCases])(
    'passes $_id from the $source in $language',
    ({ document, language }) => {
      const context = mockContentModelContext({
        defaultLanguage: language,
        liveLanguages: [language],
      });

      expect(validateContentDocument(document, context)).toEqual([]);
    },
  );

  it('reports a site settings document without a currency', () => {
    const document = { _type: siteSettingsType.name, title: MOCK_SITE_NAME };

    expect(
      validateContentDocument(document, mockContentModelContext()),
    ).toEqual([
      {
        path: ['currency'],
        level: RULE_LEVEL.ERROR,
        code: CONTENT_RULE.REQUIRED,
        params: {},
      },
    ]);
  });

  it.each(Object.values(LOCALE_ISO_CODES))(
    'starts a new redirect in the default language %s',
    (defaultLanguage) => {
      const { language } = buildNewDocument(
        redirectType,
        mockContentModelContext({ defaultLanguage }),
        findContentType,
      );

      expect(language).toBe(defaultLanguage);
    },
  );
});
