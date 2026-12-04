import { tv } from '@platform/utils/tv/tv';

export const libraryPanelVariants = tv({
  slots: {
    root: ['flex flex-col gap-4'],
    status: ['flex justify-center py-6'],
    list: ['flex flex-col gap-2'],
  },
});
