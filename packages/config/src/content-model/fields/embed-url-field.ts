import { field, rule } from '@shinefold/config/content-model/format';

import { CONTENT_RULE, URI_SCHEME } from '@shinefold/config/constants';

export const embedUrlField = () =>
  field.url('url', {
    schemes: [URI_SCHEME.HTTPS, URI_SCHEME.HTTP],
    rules: [rule.required(), rule.uri(), rule.named(CONTENT_RULE.EMBED_URL)],
  });
