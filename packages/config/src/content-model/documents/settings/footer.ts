import {
  languageSwitcherField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';

const COOKIE_SETTINGS_ITEM_TYPE = 'cookieSettingsItem';

export const footerSettingsType = contentType({
  name: 'settings_footer',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SINGLETON,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    field.array('social', { of: [field.named('socialProfile')] }),
    field.array('groups', { of: [field.named('footerLinkGroup')] }),
    field.localized('about', field.string()),
    field.localized('address', field.text()),
    field.localized('copyrightName', field.string()),
    field.array('finePrint', {
      of: [
        field.named(PORTABLE_TEXT_BLOCK_TYPE.LINK_REF),
        field.named(COOKIE_SETTINGS_ITEM_TYPE),
      ],
      rules: [
        rule.named(CONTENT_RULE.ARRAY_TYPE_AT_MOST_ONCE, {
          type: COOKIE_SETTINGS_ITEM_TYPE,
        }),
      ],
    }),
    languageSwitcherField(),
    field.boolean('showRssFeed', { default: true }),
  ],
});
