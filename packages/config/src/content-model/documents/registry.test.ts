import { faker } from '@faker-js/faker';
import { findContentType } from '@shinefold/config/content-model/registry';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import { mockFixtureDocumentCases } from '@shinefold/config/testing/content-model/fixture-documents';
import { values } from 'remeda';

import {
  CONTENT_RULE,
  LOCALE_ISO_CODES,
  RULE_LEVEL,
} from '@shinefold/config/constants';
import {
  buildNewDocument,
  validateContentDocument,
} from '@shinefold/config/content-model';

import { redirectType } from './redirect/redirect';
import { documentContentTypes } from './registry';
import { siteSettingsType } from './settings/site-settings';

faker.seed(8374);

const MOCK_SITE_NAME = faker.company.name();

const DESCRIBED_TYPES = new Set(documentContentTypes.map(({ name }) => name));

describe('documentContentTypes', () => {
  it.each(mockFixtureDocumentCases())(
    'pass every document of $case with no problems',
    ({ documents, context }) => {
      expect(
        documents
          .filter(({ _type }) => DESCRIBED_TYPES.has(_type))
          .flatMap((document) => validateContentDocument(document, context)),
      ).toEqual([]);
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

  it.each(values(LOCALE_ISO_CODES))(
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
