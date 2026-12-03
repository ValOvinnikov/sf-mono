import { field, rule } from '@shinefold/config/content-model/format';

export const SEO_FIELD = 'seo';

export const seoField = () =>
  field.named(SEO_FIELD, { rules: [rule.required()] });
