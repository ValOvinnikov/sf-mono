import { readText } from '@platform/components/features/content-editor/content-document-form/field-kinds/stored-text';
import { RICH_TEXT_DECORATOR } from '@shinefold/config/constants';
import { readMembers, readObject } from '@shinefold/config/content-model';
import { isOneOf, isString } from '@shinefold/utils/primitives';

import { tableCellTextVariants } from './table-cell-text-variants';

type TTableCellTextProps = { value: readonly unknown[] };

const DECORATORS = Object.values(RICH_TEXT_DECORATOR);

export const TableCellText = ({ value }: TTableCellTextProps) =>
  value.map(readObject).map(({ _key: blockKey, children }) => (
    <span key={readText(blockKey)}>
      {readMembers(children)
        .map(readObject)
        .map(({ _key, text, marks }) => {
          const markNames = readMembers(marks).filter(isString);
          const isStrong = markNames.includes(RICH_TEXT_DECORATOR.STRONG);
          const isEmphasis = markNames.includes(RICH_TEXT_DECORATOR.EM);
          const shown = isEmphasis ? <em>{readText(text)}</em> : readText(text);

          return (
            <span
              key={readText(_key)}
              className={tableCellTextVariants({
                isStrong,
                isEmphasis,
                isLink: markNames.some((mark) => !isOneOf(DECORATORS, mark)),
              })}
            >
              {isStrong ? <strong>{shown}</strong> : shown}
            </span>
          );
        })}
    </span>
  ));
