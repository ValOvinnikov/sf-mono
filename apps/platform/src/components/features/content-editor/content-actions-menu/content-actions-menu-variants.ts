import { tv } from '@platform/utils/tv/tv';

export const contentActionsMenuVariants = tv({
  slots: {
    root: ['relative flex items-center justify-end'],
    spinner: ['absolute top-1/2 right-full mr-2 -translate-y-1/2'],
  },
});
