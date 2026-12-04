import {
  dropdownField,
  linkReferenceField,
  markerField,
  TITLE_FIELD,
  titleField,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';
import { expandableSectionTextType } from '@shinefold/config/content-model/rich-text/article-text';
import { paragraphTextType } from '@shinefold/config/content-model/rich-text/listed-text';

import {
  ASIDE_BODY_FIELD,
  ASIDE_KIND,
  ASIDE_KIND_FIELD,
  CONTENT_TYPE_KIND,
  EXPANDABLE_SECTION_BODY_FIELD,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';

const asideKindField = dropdownField(ASIDE_KIND_FIELD, ASIDE_KIND, {
  rules: [rule.required()],
});

export const asideType = contentType({
  name: PORTABLE_TEXT_BLOCK_TYPE.ASIDE,
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: asideKindField.name },
  fields: [
    asideKindField,
    field.richText(ASIDE_BODY_FIELD, {
      type: paragraphTextType.name,
      rules: [rule.required()],
    }),
  ],
});

export const linkRefType = contentType({
  name: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [linkReferenceField({ isRequired: true })],
});

export const cookiePreferencesLinkType = contentType({
  name: PORTABLE_TEXT_BLOCK_TYPE.COOKIE_PREFERENCES_LINK,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [markerField()],
});

export const cookieListType = contentType({
  name: PORTABLE_TEXT_BLOCK_TYPE.COOKIE_LIST,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [markerField()],
});

export const expandableSectionType = contentType({
  name: PORTABLE_TEXT_BLOCK_TYPE.EXPANDABLE_SECTION,
  kind: CONTENT_TYPE_KIND.OBJECT,
  preview: { title: TITLE_FIELD },
  fields: [
    titleField(),
    field.richText(EXPANDABLE_SECTION_BODY_FIELD, {
      type: expandableSectionTextType.name,
      rules: [rule.required()],
    }),
  ],
});
