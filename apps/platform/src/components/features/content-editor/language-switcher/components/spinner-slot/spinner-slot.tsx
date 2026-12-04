import { Spinner } from '@platform/components/shared/spinner';
import { SIZE } from '@shinefold/config';

import { spinnerSlotVariants } from './spinner-slot-variants';

export type TSpinnerSlotProps = {
  isPending: boolean;
  label: string;
};

/** A small spinner whose space is kept while idle, so the controls beside it never move. */
export const SpinnerSlot = ({ isPending, label }: TSpinnerSlotProps) => (
  <span className={spinnerSlotVariants()}>
    {isPending && <Spinner label={label} size={SIZE.SM} />}
  </span>
);
