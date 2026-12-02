import { faker } from '@faker-js/faker';
import { siteSettingsType } from '@shinefold/config/content-model/documents/settings/site-settings';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import { MOCK_PUBLISHED_AT } from '@shinefold/config/testing/starter-published-at';
import { values } from 'remeda';

import {
  CONTENT_RULE,
  LOCALE_ISO_CODES,
  RULE_LEVEL,
  SITE_TYPE,
} from '@shinefold/config/constants';
import { validateContentDocument } from '@shinefold/config/content-model';

import { buildStarterDocuments } from './starter-content';

faker.seed(8377);

const MOCK_SITE_NAME = faker.company.name();

describe('the starter content against the content model', () => {
  it.each(values(LOCALE_ISO_CODES))(
    'reports the missing currency of a %s starter site settings document',
    (locale) => {
      const siteSettings = buildStarterDocuments({
        siteType: SITE_TYPE.BLOG,
        siteName: MOCK_SITE_NAME,
        locale,
        publishedAt: MOCK_PUBLISHED_AT,
      }).find(({ _type }) => _type === siteSettingsType.name)!;

      expect(
        validateContentDocument(
          { ...siteSettings, currency: undefined },
          mockContentModelContext({
            defaultLanguage: locale,
            liveLanguages: [locale],
          }),
        ),
      ).toContainEqual({
        path: ['currency'],
        level: RULE_LEVEL.ERROR,
        code: CONTENT_RULE.REQUIRED,
        params: {},
      });
    },
  );
});
