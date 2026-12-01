import { field, rule } from '@shinefold/config/content-model/format';

export const seoField = () => field.named('seo', { rules: [rule.required()] });
