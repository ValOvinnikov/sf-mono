import { HEADING_TEXT_MARK } from './heading-text';
import {
  BLOCKQUOTE_AS_CONST,
  H2_AS_CONST,
  H3_AS_CONST,
  H4_AS_CONST,
} from './html-tag';

export const RICH_TEXT_STYLE = {
  NORMAL: 'normal',
  H2: H2_AS_CONST,
  H3: H3_AS_CONST,
  H4: H4_AS_CONST,
  BLOCKQUOTE: BLOCKQUOTE_AS_CONST,
} as const;

export const RICH_TEXT_LIST = {
  BULLET: 'bullet',
  NUMBER: 'number',
} as const;

export const RICH_TEXT_DECORATOR = {
  STRONG: 'strong',
  EM: 'em',
  CODE: 'code',
  UNDERLINE: 'underline',
  STRIKE_THROUGH: 'strike-through',
  SUB: 'sub',
  SUP: 'sup',
  HIGHLIGHT: HEADING_TEXT_MARK.HIGHLIGHT,
} as const;
