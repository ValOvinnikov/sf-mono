'use client';

import { TableCellText } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/components/table-cell-text/table-cell-text';
import { TABLE_CELL_SHAPE } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/table-cell-shape';
import {
  isSamePosition,
  type TTableCell,
  type TTableCellPosition,
} from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/table-rows';
import type { TTableEditing } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/use-table-editing';
import { RichTextField } from '@platform/components/features/content-editor/fields/rich-text-field/rich-text-field';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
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
  table: TTableEditing;
};

export const TableCell = ({
  cell,
  position,
  isHeader,
  path,
  table,
}: TTableCellProps) => {
  const t = useTranslations('contentEditor.richText.table');
  const { selected, editorId } = table;
  const isSelected = Boolean(selected && isSamePosition(selected, position));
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
              control: {
                id: editorId,
                isLabelHidden: true,
                insetFocusRingGround: FOCUS_RING_GROUND.SURFACE,
                hasAutoFocus: table.isSelectedFocused,
              },
            }}
            shape={TABLE_CELL_SHAPE}
            path={path}
            value={cell.value}
            onChange={(value) => table.setCell(position, value)}
            isReadOnly={table.isReadOnly}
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
