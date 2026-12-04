import type { TTableEditing } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/use-table-editing';
import { RICH_TEXT_TABLE_MAX_COLUMNS } from '@platform/constants/rich-text-table';
import type { TMaybeUndefined } from '@shinefold/config/types';
import type { useTranslations } from 'next-intl';

type TTableTranslate = ReturnType<
  typeof useTranslations<'contentEditor.richText.table'>
>;

type TTableToolbarAction = {
  id: string;
  label: string;
  onSelect: () => void;
  disabledReason: TMaybeUndefined<string>;
  isDisabled: boolean;
  isDeleting: boolean;
};

export const TABLE_TOOLBAR_GROUPS = [
  ['rowAbove', 'rowBelow'],
  ['columnLeft', 'columnRight'],
  ['deleteRow', 'deleteColumn'],
] as const;

type TTableToolbarActionId = (typeof TABLE_TOOLBAR_GROUPS)[number][number];

export const tableToolbarActions = (
  table: TTableEditing,
  t: TTableTranslate,
): Record<TTableToolbarActionId, TTableToolbarAction> => {
  const { selected, isReadOnly, canAddColumn, canDeleteRow, canDeleteColumn } =
    table;
  const noSelection = selected ? undefined : t('selectCellFirst');
  const limit = canAddColumn
    ? undefined
    : t('columnLimit', {
        count: table.columnCount,
        max: RICH_TEXT_TABLE_MAX_COLUMNS,
      });
  const add = (
    id: TTableToolbarActionId,
    reason: TMaybeUndefined<string>,
  ): TTableToolbarAction => ({
    id,
    label: t(id),
    onSelect: table[id],
    disabledReason: reason,
    isDisabled: isReadOnly || Boolean(reason),
    isDeleting: false,
  });
  const remove = (
    id: TTableToolbarActionId,
    isAllowed: boolean,
  ): TTableToolbarAction => ({
    ...add(id, noSelection),
    isDisabled: isReadOnly || Boolean(noSelection) || !isAllowed,
    isDeleting: true,
  });

  return {
    rowAbove: add('rowAbove', noSelection),
    rowBelow: add('rowBelow', undefined),
    columnLeft: add('columnLeft', noSelection ?? limit),
    columnRight: add('columnRight', noSelection ?? limit),
    deleteRow: remove('deleteRow', canDeleteRow),
    deleteColumn: remove('deleteColumn', canDeleteColumn),
  };
};
