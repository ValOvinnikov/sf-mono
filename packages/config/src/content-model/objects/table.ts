import {
  contentType,
  field,
  rule,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_RULE,
  CONTENT_TYPE_KIND,
  PORTABLE_TEXT_BLOCK_TYPE,
  RICH_TEXT_DECORATOR,
  RICH_TEXT_STYLE,
  RULE_LEVEL,
} from '@shinefold/config/constants';

const cellTextShape = {
  styles: [RICH_TEXT_STYLE.NORMAL],
  lists: [],
  decorators: [RICH_TEXT_DECORATOR.STRONG, RICH_TEXT_DECORATOR.EM],
  annotations: [PORTABLE_TEXT_BLOCK_TYPE.LINK_REF],
  embeds: [],
  isOneLine: true,
};

const cellField = field.object('cell', {
  fields: [field.richText('value', { of: cellTextShape })],
});

const rowField = field.object('row', {
  fields: [field.array('cells', { of: [cellField] })],
});

export const tableType = contentType({
  name: PORTABLE_TEXT_BLOCK_TYPE.TABLE,
  kind: CONTENT_TYPE_KIND.OBJECT,
  rules: [
    rule.named(CONTENT_RULE.TABLE_COLUMN_COUNT, undefined, {
      level: RULE_LEVEL.WARNING,
    }),
  ],
  fields: [field.number('headerRows'), field.array('rows', { of: [rowField] })],
});
