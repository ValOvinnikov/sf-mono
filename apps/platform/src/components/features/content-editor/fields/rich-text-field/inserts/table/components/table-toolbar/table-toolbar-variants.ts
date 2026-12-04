import { buttonVariants } from '@platform/components/shared/button/button-variants';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { tv } from '@platform/utils/tv/tv';
import { SIZE } from '@shinefold/config';

export const tableToolbarVariants = tv({
  slots: {
    bar: [
      'flex flex-wrap items-center gap-1 p-1',
      'rounded-platform-control border border-platform-line bg-platform-surface-2',
    ],
    divider: ['mx-1 h-4 w-px bg-platform-line'],
    button: [],
  },
  variants: {
    isDeleting: {
      true: {
        button: buttonVariants({
          variant: BUTTON_VARIANT.DANGER,
          size: SIZE.XS,
        }).root(),
      },
      false: {
        button: buttonVariants({
          variant: BUTTON_VARIANT.SECONDARY,
          size: SIZE.XS,
        }).root(),
      },
    },
  },
});
