import { contentType } from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  PORTABLE_TEXT_BLOCK_TYPE,
  RICH_TEXT_DECORATOR,
  RICH_TEXT_LIST,
  RICH_TEXT_STYLE,
} from '@shinefold/config/constants';

const { STRONG, EM, SUB, SUP } = RICH_TEXT_DECORATOR;

const listedTextShape = {
  styles: [RICH_TEXT_STYLE.NORMAL],
  lists: Object.values(RICH_TEXT_LIST),
  decorators: [STRONG, EM, SUB, SUP],
  annotations: [PORTABLE_TEXT_BLOCK_TYPE.LINK_REF],
  embeds: [],
};

export const listedTextType = contentType({
  name: 'listedText',
  kind: CONTENT_TYPE_KIND.RICH_TEXT,
  ...listedTextShape,
});

export const paragraphTextType = contentType({
  name: 'paragraphText',
  kind: CONTENT_TYPE_KIND.RICH_TEXT,
  ...listedTextShape,
  lists: [],
});

export const headingTextType = contentType({
  name: 'headingText',
  kind: CONTENT_TYPE_KIND.RICH_TEXT,
  styles: [RICH_TEXT_STYLE.NORMAL],
  lists: [],
  decorators: [RICH_TEXT_DECORATOR.HIGHLIGHT],
  annotations: [],
  embeds: [],
  isOneLine: true,
  maxBlocks: 1,
});
