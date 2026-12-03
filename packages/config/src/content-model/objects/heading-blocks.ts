import {
  HEADING_BLOCK_HEADING_FIELD,
  HEADING_BLOCK_SUPPORTING_TEXT_FIELD,
} from '@shinefold/config/content-model/fields';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';
import { headingTextType } from '@shinefold/config/content-model/rich-text/listed-text';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  SHORT_TEXT_ROWS,
} from '@shinefold/config/constants';

export const pageHeadingBlockType = contentType({
  name: 'pageHeadingBlock',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    field.string(HEADING_BLOCK_HEADING_FIELD, { rules: [rule.required()] }),
    field.text(HEADING_BLOCK_SUPPORTING_TEXT_FIELD, { rows: SHORT_TEXT_ROWS }),
  ],
});

export const moduleHeadingBlockType = contentType({
  name: 'moduleHeadingBlock',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    field.localized(
      HEADING_BLOCK_HEADING_FIELD,
      field.richText({ type: headingTextType.name }),
      {
        rules: [
          rule.named(CONTENT_RULE.DEFAULT_LANGUAGE_FILLED, {
            isTextRequired: true,
          }),
        ],
      },
    ),
    field.localized(HEADING_BLOCK_SUPPORTING_TEXT_FIELD, field.text()),
  ],
});
