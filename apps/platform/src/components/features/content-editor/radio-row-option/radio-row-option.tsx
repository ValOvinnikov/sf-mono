import { Radio } from '@base-ui/react/radio';
import { DecorativeGlyph } from '@platform/components/shared/decorative-glyph';
import { type ReactNode, useId } from 'react';

import { radioRowOptionVariants } from './radio-row-option-variants';

export type TRadioRowOptionProps = {
  value: string;
  label: string;
  detail?: ReactNode;
  glyph?: ReactNode;
  describedBy?: string;
  isSelected: boolean;
};

export const RadioRowOption = ({
  value,
  label,
  detail,
  glyph,
  describedBy,
  isSelected,
}: TRadioRowOptionProps) => {
  const labelId = useId();
  const detailId = useId();
  const {
    root,
    dot,
    mark,
    glyph: glyphSlot,
    text,
    label: labelSlot,
    detail: detailSlot,
  } = radioRowOptionVariants({ isSelected });

  return (
    <Radio.Root
      value={value}
      aria-labelledby={labelId}
      aria-describedby={detail ? detailId : describedBy}
      className={root()}
    >
      <span aria-hidden={true} className={dot()}>
        <Radio.Indicator className={mark()} />
      </span>
      <DecorativeGlyph glyph={glyph} className={glyphSlot()} />
      <span className={text()}>
        <span id={labelId} className={labelSlot()}>
          {label}
        </span>
        {detail && (
          <span id={detailId} className={detailSlot()}>
            {detail}
          </span>
        )}
      </span>
    </Radio.Root>
  );
};
