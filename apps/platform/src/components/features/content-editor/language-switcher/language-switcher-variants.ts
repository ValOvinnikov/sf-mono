import { tv } from '@platform/utils/tv/tv';

export const languageSwitcherVariants = tv({
  slots: {
    root: ['flex items-center gap-2'],
    spinner: ['max-md:order-last'],
    trigger: ['flex-1 justify-between gap-1.5'],
  },
});
