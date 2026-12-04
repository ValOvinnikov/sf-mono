import { POST_TAKEAWAYS_SUMMARY_FIELD } from '@shinefold/config/content-model/fields/post-takeaways-field';
import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  POST_SUMMARY_MAX_BLOCKS,
  POST_SUMMARY_MAX_WORDS,
  RICH_TEXT_DECORATOR,
  RICH_TEXT_LIST,
  RICH_TEXT_STYLE,
} from '@shinefold/config/constants';

const summaryTextShape = {
  styles: [RICH_TEXT_STYLE.NORMAL],
  lists: Object.values(RICH_TEXT_LIST),
  decorators: [RICH_TEXT_DECORATOR.STRONG, RICH_TEXT_DECORATOR.EM],
  annotations: [],
  embeds: [],
};

export const postTakeawaysType = contentType({
  name: 'postTakeaways',
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: [
    field.richText(POST_TAKEAWAYS_SUMMARY_FIELD, {
      of: summaryTextShape,
      rules: [
        rule.required(),
        rule.max(POST_SUMMARY_MAX_BLOCKS),
        rule.named(CONTENT_RULE.MAX_WORDS, { limit: POST_SUMMARY_MAX_WORDS }),
      ],
    }),
    field.datetime('generatedAt', { isHidden: true }),
    field.string('model', { isHidden: true }),
  ],
});
