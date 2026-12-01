import { contentType, field } from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND } from '@shinefold/config/constants';

export const slugType = contentType({
  name: 'slug',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [field.string('current'), field.string('source')],
});
