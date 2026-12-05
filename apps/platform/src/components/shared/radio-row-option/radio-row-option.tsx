import { Radio } from '@base-ui/react/radio';
import { DecorativeGlyph } from '@platform/components/shared/decorative-glyph';
import type { TMaybeNull } from '@shinefold/config';
import { type ReactNode, type Ref, useId } from 'react';

import { radioRowOptionVariants } from './radio-row-option-variants';

export type TRadioRowOptionProps = {
  value: string;
  label: string;
  detail?: ReactNode;
  glyph?: ReactNode;
  describedBy?: string;
  lockReason?: string;
  isSelected: boolean;
  isCompact?: boolean;
  ref?: Ref<TMaybeNull<HTMLButtonElement>>;
};

export const RadioRowOption = ({
  value,
  label,
  detail,
  glyph,
  describedBy,
  lockReason,
  isSelected,
  isCompact = false,
  ref,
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
    lockReason: lockReasonSlot,
  } = radioRowOptionVariants({
    isSelected,
    isLocked: Boolean(lockReason),
    isCompact,
  });
  const hasDescription = Boolean(detail || lockReason);

  return (
    <Radio.Root
      ref={ref}
      value={value}
      aria-labelledby={labelId}
      aria-describedby={hasDescription ? detailId : describedBy}
      aria-disabled={lockReason ? true : undefined}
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
        {hasDescription && (
          <span id={detailId} className={detailSlot()}>
            {detail}
            {lockReason && (
              <span className={lockReasonSlot()}>{lockReason}</span>
            )}
          </span>
        )}
      </span>
    </Radio.Root>
  );
};
