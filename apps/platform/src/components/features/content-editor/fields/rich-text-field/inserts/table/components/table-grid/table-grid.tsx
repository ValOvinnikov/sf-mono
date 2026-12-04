'use client';

import { TableCell } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/components/table-cell/table-cell';
import type { TTableRow } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/table-rows';
import type { TTableEditing } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/use-table-editing';
import { RICH_TEXT_TABLE_FIELD } from '@platform/constants/rich-text-table';
import type { TContentPath } from '@shinefold/config/content-model';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

import { tableGridVariants } from './table-grid-variants';

type TTableGridProps = {
  table: TTableEditing;
  path: TContentPath;
  editorId: string;
};

const { ROWS, CELLS, VALUE } = RICH_TEXT_TABLE_FIELD;

export const TableGrid = ({ table, path, editorId }: TTableGridProps) => {
  const { rows, headerRows } = table;
  const { scroller, grid } = tableGridVariants();
  const header = rows.slice(0, headerRows);
  const body = rows.slice(header.length);

  const renderRow = (row: TTableRow, rowIndex: number) => (
    <tr key={row._key}>
      {(row.cells ?? []).map((cell, column) => (
        <TableCell
          key={cell._key}
          cell={cell}
          position={{ row: rowIndex, column }}
          isHeader={rowIndex < headerRows}
          path={[
            ...path,
            ROWS,
            { _key: row._key },
            CELLS,
            { _key: cell._key },
            VALUE,
          ]}
          editorId={editorId}
          table={table}
        />
      ))}
    </tr>
  );

  return (
    <div className={scroller()}>
      <table className={grid()}>
        {hasArrayGotItems(header) && <thead>{header.map(renderRow)}</thead>}
        <tbody>
          {body.map((row, index) => renderRow(row, index + header.length))}
        </tbody>
      </table>
    </div>
  );
};
