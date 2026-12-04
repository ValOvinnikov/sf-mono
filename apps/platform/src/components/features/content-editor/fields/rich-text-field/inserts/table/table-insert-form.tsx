'use client';

import type { TRichTextInsertFormProps } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/rich-text-insert';

import { TableFooter } from './components/table-footer/table-footer';
import { TableGrid } from './components/table-grid/table-grid';
import { TableToolbar } from './components/table-toolbar/table-toolbar';
import { useTableEditing } from './use-table-editing';

export const TableInsertForm = ({
  member,
  path,
  firstFieldId,
  onChange,
}: TRichTextInsertFormProps) => {
  const table = useTableEditing({ member, firstFieldId, onChange });

  return (
    <>
      <TableToolbar table={table} />
      <TableGrid table={table} path={path} editorId={firstFieldId} />
      <TableFooter table={table} path={path} />
    </>
  );
};
