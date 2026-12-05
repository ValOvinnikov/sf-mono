import { PORTABLE_TEXT_FIELD_TYPE } from '@platform/constants/portable-text';
import { defineSchema } from '@portabletext/editor';
import {
  RICH_TEXT_DECORATOR,
  RICH_TEXT_LIST,
  RICH_TEXT_STYLE,
} from '@shinefold/config/constants';

export const WEB_ADDRESS_LINK_DEFINITION = {
  name: 'link',
  fields: [{ name: 'href', type: PORTABLE_TEXT_FIELD_TYPE.STRING }],
} as const;

/** Must match `@shinefold/email`'s `serializePortableText`, which silently drops any block type, style or mark it does not recognise. */
export const EMAIL_PORTABLE_TEXT_SCHEMA = defineSchema({
  decorators: [
    { name: RICH_TEXT_DECORATOR.STRONG },
    { name: RICH_TEXT_DECORATOR.EM },
  ],
  styles: [{ name: RICH_TEXT_STYLE.NORMAL }, { name: RICH_TEXT_STYLE.H2 }],
  lists: [{ name: RICH_TEXT_LIST.BULLET }, { name: RICH_TEXT_LIST.NUMBER }],
  annotations: [WEB_ADDRESS_LINK_DEFINITION],
});
