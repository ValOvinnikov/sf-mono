import {
  TITLE_FIELD,
  titleField,
  translatedPageReferenceField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
  type TFieldScope,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  DOCUMENT_KIND,
  FIELD_DISPLAY,
  LINK_TYPE,
  REFERENCE_FILTER,
} from '@shinefold/config/constants';

import {
  hasExternalUrl,
  hasLinkLabel,
  isEveryExternalUrlWebAddress,
  isInternalPageSet,
  isLinkType,
  LINK_TYPE_FIELD,
} from './link-rules';

const LABEL_MAX_LENGTH = 60;

const isNotInternal = (scope: TFieldScope): boolean =>
  !isLinkType(LINK_TYPE.INTERNAL)(scope);

const isNotExternal = (scope: TFieldScope): boolean =>
  !isLinkType(LINK_TYPE.EXTERNAL)(scope);

export const linkType = contentType({
  name: 'link',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    field.localized('label', field.string(), {
      rules: [
        rule.local(CONTENT_RULE.LINK_LABEL_REQUIRED, hasLinkLabel),
        rule.maxLength(LABEL_MAX_LENGTH),
      ],
    }),
    field.string(LINK_TYPE_FIELD, {
      options: LINK_TYPE,
      display: FIELD_DISPLAY.RADIO,
      default: LINK_TYPE.INTERNAL,
      rules: [rule.required()],
    }),
    translatedPageReferenceField('internalReference', {
      filter: REFERENCE_FILTER.ONE_PAGE_PER_TRANSLATION_GROUP,
      isHidden: isNotInternal,
      rules: [
        rule.local(CONTENT_RULE.LINK_INTERNAL_PAGE_REQUIRED, isInternalPageSet),
      ],
    }),
    field.localized('url', field.string(), {
      isHidden: isNotExternal,
      rules: [
        rule.local(CONTENT_RULE.LINK_URL_REQUIRED, hasExternalUrl),
        rule.local(
          CONTENT_RULE.LINK_URL_WEB_ADDRESS,
          isEveryExternalUrlWebAddress,
        ),
      ],
    }),
    field.boolean('openInNewTab', { default: false, isHidden: isNotExternal }),
  ],
});
