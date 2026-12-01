import { field, rule } from '@shinefold/config/content-model/format';

import { CONTENT_RULE } from '@shinefold/config/constants';

export const embedUrlField = () =>
  field.url('url', {
    schemes: ['https', 'http'],
    rules: [rule.required(), rule.uri(), rule.named(CONTENT_RULE.EMBED_URL)],
  });
