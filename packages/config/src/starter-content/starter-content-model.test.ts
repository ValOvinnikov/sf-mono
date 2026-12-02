import { siteSettingsType } from '@shinefold/config/content-model/documents/settings/site-settings';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import { mockStarterSiteDocuments } from '@shinefold/config/testing/content-model/fixture-documents';
import { values } from 'remeda';

import {
  CONTENT_RULE,
  LOCALE_ISO_CODES,
  RULE_LEVEL,
  SITE_TYPE,
} from '@shinefold/config/constants';
import { validateContentDocument } from '@shinefold/config/content-model';

describe('the starter content against the content model', () => {
  it.each(values(LOCALE_ISO_CODES))(
    'reports the missing currency of a %s starter site settings document',
    (locale) => {
      const siteSettings = mockStarterSiteDocuments(
        SITE_TYPE.BLOG,
        locale,
      ).find(({ _type }) => _type === siteSettingsType.name)!;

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
