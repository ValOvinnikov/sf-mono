import {
  richTextInsertCopyKey,
  type TRichTextInsert,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';
import { RICH_TEXT_TABLE_MAX_COLUMNS } from '@platform/constants/rich-text-table';
import { ICONS } from '@shinefold/config';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';

import { TableInsertForm } from './table-insert-form';
import { readTable } from './table-read';
import { buildTable, columnCountOf } from './table-rows';

const { TABLE } = PORTABLE_TEXT_BLOCK_TYPE;

export const tableInsert = {
  type: TABLE,
  icon: ICONS.TABLE,
  hintValues: { max: RICH_TEXT_TABLE_MAX_COLUMNS },
  build: buildTable,
  summary: (member, t) => {
    const { rows } = readTable(member);

    return t(richTextInsertCopyKey.summary(TABLE), {
      columns: columnCountOf(rows),
      rows: rows.length,
    });
  },
  Form: TableInsertForm,
} satisfies TRichTextInsert;
