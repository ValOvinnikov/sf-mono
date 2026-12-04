'use client';

import { ContentFieldWriteContext } from '@platform/components/features/content-editor/content-document-form/content-field/content-field-write-context';
import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { useContentField } from '@platform/components/features/content-editor/content-document-form/use-content-field';
import { RICH_TEXT_TABLE_FIELD } from '@platform/constants/rich-text-table';
import { useContext, useId } from 'react';

import { TableFooter } from './components/table-footer/table-footer';
import { TableGrid } from './components/table-grid/table-grid';
import { TableToolbar } from './components/table-toolbar/table-toolbar';
import { useTableEditing } from './use-table-editing';

export const TableField = ({ path, value, onChange }: TFieldKindProps) => {
  const tablePath = path.slice(0, -1);
  const headerPath = [...tablePath, RICH_TEXT_TABLE_FIELD.HEADER_ROWS];
  const header = useContentField(headerPath);
  const write = useContext(ContentFieldWriteContext);
  const editorId = useId();
  const table = useTableEditing({
    value,
    headerValue: header?.value,
    editorId,
    setRows: onChange,
    setHeaderRows: (headerRows) => {
      header?.setValue(headerRows);
      write?.(headerPath, headerRows);
    },
  });

  return (
    <>
      <TableToolbar table={table} />
      <TableGrid table={table} path={path} />
      <TableFooter table={table} path={tablePath} />
    </>
  );
};
