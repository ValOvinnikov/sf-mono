import type { TTableCell } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/table/table-rows';
import { RICH_TEXT_DECORATOR } from '@shinefold/config/constants';
import { isOneOf } from '@shinefold/utils/primitives';

import { tableCellTextVariants } from './table-cell-text-variants';

type TTableCellTextProps = { value: TTableCell['value'] };

const DECORATORS = Object.values(RICH_TEXT_DECORATOR);

export const TableCellText = ({ value = [] }: TTableCellTextProps) =>
  value.map(({ _key: blockKey, children = [] }) => (
    <span key={blockKey}>
      {children.map(({ _key, text, marks = [] }) => (
        <span
          key={_key}
          className={tableCellTextVariants({
            isStrong: marks.includes(RICH_TEXT_DECORATOR.STRONG),
            isEmphasis: marks.includes(RICH_TEXT_DECORATOR.EM),
            isLink: marks.some((mark) => !isOneOf(DECORATORS, mark)),
          })}
        >
          {text}
        </span>
      ))}
    </span>
  ));
