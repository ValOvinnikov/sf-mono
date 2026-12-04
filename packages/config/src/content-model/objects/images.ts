import {
  altSuggestedField,
  dropdownField,
  imageAltField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  IMAGE_LAYOUT,
  IMAGE_LAYOUT_FIELD,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';

export const imageWithAltType = contentType({
  name: 'imageWithAlt',
  kind: CONTENT_TYPE_KIND.OBJECT,
  isImage: true,
  fields: [imageAltField(), altSuggestedField()],
});

export const localizedImageWithAltType = contentType({
  name: 'localizedImageWithAlt',
  kind: CONTENT_TYPE_KIND.OBJECT,
  isImage: true,
  fields: [
    field.localized('alt', field.string(), {
      rules: [rule.named(CONTENT_RULE.IMAGE_ALT_FILLED)],
    }),
  ],
});

export const bodyImageType = contentType({
  name: PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE,
  kind: CONTENT_TYPE_KIND.OBJECT,
  isImage: true,
  fields: [
    imageAltField(),
    altSuggestedField(),
    dropdownField(IMAGE_LAYOUT_FIELD, IMAGE_LAYOUT),
  ],
});
