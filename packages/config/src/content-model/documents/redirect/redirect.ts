import {
  dropdownField,
  LANGUAGE_FIELD,
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_IS_AUTOMATIC_FIELD,
  REDIRECT_IS_PREFIX_FIELD,
  REDIRECT_SOURCE_FIELD,
  REDIRECT_STATUS_FIELD,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_LOOKUP_RULE,
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  FIELD_DISPLAY,
  LOCALE_ISO_CODES,
  REDIRECT_STATUS,
  SHORT_TEXT_ROWS,
  RULE_LEVEL,
} from '@shinefold/config/constants';

import {
  isAutomaticRedirect,
  isDestinationOtherThanSource,
  isNotHomePath,
  isSitePath,
} from './redirect-rules';

const warning = { level: RULE_LEVEL.WARNING };

const sitePath = () => rule.local(CONTENT_RULE.REDIRECT_SITE_PATH, isSitePath);

const automaticRedirectUnchanged = () =>
  rule.lookup(CONTENT_LOOKUP_RULE.AUTOMATIC_REDIRECT_UNCHANGED, warning);

export const redirectType = contentType({
  name: 'redirect',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  preview: { title: REDIRECT_SOURCE_FIELD },
  fields: [
    dropdownField(LANGUAGE_FIELD, LOCALE_ISO_CODES, {
      default: ({ defaultLanguage }) => defaultLanguage,
      isReadOnly: isAutomaticRedirect,
      rules: [rule.required()],
    }),
    field.string(REDIRECT_SOURCE_FIELD, {
      isReadOnly: isAutomaticRedirect,
      rules: [
        rule.required(),
        rule.local(CONTENT_RULE.REDIRECT_SOURCE_NOT_HOME, isNotHomePath),
        sitePath(),
        rule.lookup(CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_CHAINED),
        rule.lookup(CONTENT_LOOKUP_RULE.REDIRECT_SOURCE_NOT_SHADOWED, warning),
        automaticRedirectUnchanged(),
      ],
    }),
    field.string(REDIRECT_DESTINATION_FIELD, {
      isReadOnly: isAutomaticRedirect,
      rules: [
        rule.required(),
        sitePath(),
        rule.lookup(CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_NOT_CHAINED),
        rule.local(
          CONTENT_RULE.REDIRECT_DESTINATION_DIFFERS,
          isDestinationOtherThanSource,
        ),
        rule.lookup(CONTENT_LOOKUP_RULE.REDIRECT_DESTINATION_PUBLISHED),
        automaticRedirectUnchanged(),
      ],
    }),
    field.boolean(REDIRECT_IS_PREFIX_FIELD, { default: false }),
    field.string(REDIRECT_STATUS_FIELD, {
      options: REDIRECT_STATUS,
      display: FIELD_DISPLAY.RADIO,
      default: REDIRECT_STATUS.PERMANENT,
    }),
    field.text('description', { rows: SHORT_TEXT_ROWS }),
    field.boolean(REDIRECT_IS_AUTOMATIC_FIELD, {
      isReadOnly: true,
      isHidden: ({ value }) => value !== true,
    }),
  ],
});
