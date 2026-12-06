import { tv } from '@platform/utils/tv/tv';

export const modulePanelVariants = tv({
  slots: {
    root: ['flex flex-col gap-3'],
    back: ['self-start'],
    heading: ['flex flex-wrap items-center gap-2'],
    shared: ['mb-4'],
    foot: ['mt-5 flex flex-wrap justify-end gap-2'],
  },
});
