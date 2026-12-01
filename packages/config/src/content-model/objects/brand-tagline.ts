import { dropdownField } from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  BRAND_TAGLINE_SEPARATORS,
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
} from '@shinefold/config/constants';

const ITEM_TEXT_MAX_LENGTH = 15;
const ITEMS_MAX = 4;

const itemTextField = field.localized('text', field.string(), {
  rules: [
    rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED),
    rule.maxLength(ITEM_TEXT_MAX_LENGTH),
  ],
});

export const brandTaglineItemType = contentType({
  name: 'brandTaglineItem',
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: itemTextField.name },
  fields: [itemTextField],
});

export const brandTaglineType = contentType({
  name: 'brandTagline',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    field.array('items', {
      of: [field.named(brandTaglineItemType.name)],
      rules: [rule.max(ITEMS_MAX)],
    }),
    dropdownField('separator', BRAND_TAGLINE_SEPARATORS, {
      default: BRAND_TAGLINE_SEPARATORS.DOT,
      rules: [rule.required()],
    }),
  ],
});
