import { faker } from '@faker-js/faker';
import { findContentType } from '@shinefold/config/content-model/registry';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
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
import { siteSettingsType } from './settings/site-settings';

faker.seed(8374);

const MOCK_SITE_NAME = faker.company.name();

describe('the settings and library documents', () => {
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
