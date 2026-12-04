import {
  richTextInsertCopyKey,
  type TRichTextInsert,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { ICONS } from '@shinefold/config';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import type { CookieList } from '@shinefold/config/content-model/generated/content-types';

const { COOKIE_LIST } = PORTABLE_TEXT_BLOCK_TYPE;

export const cookieListInsert = {
  type: COOKIE_LIST,
  icon: ICONS.COOKIE,
  build: (): CookieList => ({ _type: COOKIE_LIST }),
  summary: (_member, t) => t(richTextInsertCopyKey.summary(COOKIE_LIST)),
} satisfies TRichTextInsert;
