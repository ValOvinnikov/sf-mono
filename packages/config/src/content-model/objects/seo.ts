import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  SEO_META_DESCRIPTION_MAX_LENGTH,
  SEO_META_TITLE_MAX_LENGTH,
  SEO_META_TITLE_MIN_LENGTH,
  SEO_OG_DESCRIPTION_MAX_LENGTH,
  SEO_OG_TITLE_MAX_LENGTH,
  SHORT_TEXT_ROWS,
} from '@shinefold/config/constants';

import { imageWithAltType } from './images';

export const openGraphType = contentType({
  name: 'openGraph',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    field.string('ogTitle', { rules: [rule.max(SEO_OG_TITLE_MAX_LENGTH)] }),
    field.text('ogDescription', {
      rows: SHORT_TEXT_ROWS,
      rules: [rule.max(SEO_OG_DESCRIPTION_MAX_LENGTH)],
    }),
    field.named(imageWithAltType.name, { name: 'ogImage' }),
  ],
});

export const seoType = contentType({
  name: 'seo',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    field.string('metaTitle', {
      rules: [
        rule.required(),
        rule.min(SEO_META_TITLE_MIN_LENGTH),
        rule.max(SEO_META_TITLE_MAX_LENGTH),
      ],
    }),
    field.text('metaDescription', {
      rows: SHORT_TEXT_ROWS,
      rules: [rule.max(SEO_META_DESCRIPTION_MAX_LENGTH)],
    }),
    field.named(openGraphType.name),
  ],
});
