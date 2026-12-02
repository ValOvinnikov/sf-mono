import { contentType, field } from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';

export const codeType = contentType({
  name: PORTABLE_TEXT_BLOCK_TYPE.CODE,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    field.string('language'),
    field.string('filename'),
    field.text(PORTABLE_TEXT_BLOCK_TYPE.CODE),
    field.array('highlightedLines', { of: [field.number()] }),
  ],
});
