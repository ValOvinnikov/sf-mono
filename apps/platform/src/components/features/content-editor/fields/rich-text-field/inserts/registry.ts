import type { TMaybeUndefined } from '@shinefold/config/types';

import { asideInsert } from './aside/aside-insert';
import { codeInsert } from './code/code-insert';
import { cookieListInsert } from './cookie-list/cookie-list-insert';
import { expandableSectionInsert } from './expandable-section/expandable-section-insert';
import { imageInsert } from './image/image-insert';
import type { TRichTextInsert } from './rich-text-insert';
import { tableInsert } from './table/table-insert';

const RICH_TEXT_INSERTS: readonly TRichTextInsert[] = [
  imageInsert,
  codeInsert,
  asideInsert,
  cookieListInsert,
  expandableSectionInsert,
  tableInsert,
];

export const findRichTextInsert = (
  type: string,
): TMaybeUndefined<TRichTextInsert> =>
  RICH_TEXT_INSERTS.find((insert) => insert.type === type);

export const offeredRichTextInserts = (
  embeds: readonly string[],
): readonly TRichTextInsert[] =>
  RICH_TEXT_INSERTS.filter(({ type }) => embeds.includes(type));
