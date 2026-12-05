import { Spinner } from '@platform/components/shared/spinner';
import { SIZE } from '@shinefold/config';
import type { IWithClassName } from '@shinefold/config/types';

import { spinnerSlotVariants } from './spinner-slot-variants';

export type TSpinnerSlotProps = IWithClassName & {
  isPending: boolean;
  label: string;
};

/** A small spinner whose space is kept while idle, so the controls beside it never move. */
export const SpinnerSlot = ({
  isPending,
  label,
  className,
}: TSpinnerSlotProps) => (
  <span className={spinnerSlotVariants({ class: className })}>
    {isPending && <Spinner label={label} size={SIZE.SM} />}
  </span>
);
