import { Radio } from '@base-ui/react/radio';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useId } from 'react';

import { authorOptionVariants } from './author-option-variants';

export type TAuthorOptionProps = {
  value: string;
  label: string;
  detail?: TMaybeUndefined<string>;
  describedBy?: string;
  isSelected: boolean;
};

export const AuthorOption = ({
  value,
  label,
  detail,
  describedBy,
  isSelected,
}: TAuthorOptionProps) => {
  const labelId = useId();
  const detailId = useId();
  const {
    root,
    dot,
    mark,
    text,
    label: labelSlot,
    detail: detailSlot,
  } = authorOptionVariants({ isSelected });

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
