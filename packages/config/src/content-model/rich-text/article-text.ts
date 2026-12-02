import { contentType } from '@shinefold/config/content-model/format';

import {
  CONTENT_TYPE_KIND,
  PORTABLE_TEXT_BLOCK_TYPE,
  RICH_TEXT_DECORATOR,
  RICH_TEXT_LIST,
  RICH_TEXT_STYLE,
} from '@shinefold/config/constants';

const { NORMAL, H2, H3, H4, BLOCKQUOTE } = RICH_TEXT_STYLE;
const { STRONG, EM, CODE, UNDERLINE, STRIKE_THROUGH, SUB, SUP } =
  RICH_TEXT_DECORATOR;

const articleTextShape = {
  lists: Object.values(RICH_TEXT_LIST),
  decorators: [STRONG, EM, CODE, UNDERLINE, STRIKE_THROUGH, SUB, SUP],
  annotations: [
    PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
    PORTABLE_TEXT_BLOCK_TYPE.COOKIE_PREFERENCES_LINK,
  ],
};

const articleTextEmbeds = [
  PORTABLE_TEXT_BLOCK_TYPE.BODY_IMAGE,
  PORTABLE_TEXT_BLOCK_TYPE.CODE,
  PORTABLE_TEXT_BLOCK_TYPE.ASIDE,
  PORTABLE_TEXT_BLOCK_TYPE.COOKIE_LIST,
];

export const articleTextType = contentType({
  name: 'articleText',
  kind: CONTENT_TYPE_KIND.RICH_TEXT,
  ...articleTextShape,
  styles: [NORMAL, H2, H3, H4, BLOCKQUOTE],
  embeds: [
    ...articleTextEmbeds,
    PORTABLE_TEXT_BLOCK_TYPE.EXPANDABLE_SECTION,
    PORTABLE_TEXT_BLOCK_TYPE.TABLE,
  ],
});

export const expandableSectionTextType = contentType({
  name: 'expandableSectionText',
  kind: CONTENT_TYPE_KIND.RICH_TEXT,
  ...articleTextShape,
  styles: [NORMAL, H4, BLOCKQUOTE],
  embeds: articleTextEmbeds,
});
