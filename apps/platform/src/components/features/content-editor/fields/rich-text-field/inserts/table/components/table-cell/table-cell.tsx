'use client';

import { TableCellText } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/components/table-cell-text/table-cell-text';
import { TABLE_CELL_SHAPE } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/table-cell-shape';
import type {
  TTableCell,
  TTableCellPosition,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/table-rows';
import type { TTableEditing } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/use-table-editing';
import { RichTextField } from '@platform/components/features/content-editor/fields/rich-text-field/rich-text-field';
import { KEY } from '@platform/constants/keyboard';
import type { TContentPath } from '@shinefold/config/content-model';
import { useTranslations } from 'next-intl';
import type { KeyboardEvent } from 'react';

import { tableCellVariants } from './table-cell-variants';

type TTableCellProps = {
  cell: TTableCell;
  position: TTableCellPosition;
  isHeader: boolean;
  path: TContentPath;
  editorId: string;
  table: TTableEditing;
};

export const TableCell = ({
  cell,
  position,
  isHeader,
  path,
  editorId,
  table,
}: TTableCellProps) => {
  const t = useTranslations('contentEditor.richText.table');
  const { selected } = table;
  const isSelected =
    selected?.row === position.row && selected.column === position.column;
  const label = t('cellName', {
    row: position.row + 1,
    column: position.column + 1,
  });
  const Cell = isHeader ? 'th' : 'td';
  const slots = tableCellVariants({ isHeader, isSelected });

  const moveOnTab = (event: KeyboardEvent) => {
    if (event.key !== KEY.TAB) return;
    event.stopPropagation();
    if (table.step(position, event.shiftKey ? -1 : 1)) event.preventDefault();
  };

  return (
    <Cell
      scope={isHeader ? 'col' : undefined}
      className={slots.cell()}
      onKeyDown={isSelected ? moveOnTab : undefined}
    >
      {isSelected ? (
        <div className={slots.editor()}>
          <RichTextField
            formField={{
              label,
              control: { id: editorId, isLabelHidden: true },
            }}
            shape={TABLE_CELL_SHAPE}
            path={path}
            value={cell.value ?? []}
            onChange={(value) =>
              table.setCell(position, value as TTableCell['value'])
            }
            isReadOnly={false}
          />
        </div>
      ) : (
        <button
          type="button"
          tabIndex={-1}
          onClick={() => table.select(position)}
          className={slots.view()}
        >
          <span className={slots.name()}>{label}</span>
          <TableCellText value={cell.value} />
        </button>
      )}
    </Cell>
  );
};
