import { tv } from '@platform/utils/tv/tv';

export const menuEntryPanelVariants = tv({
  slots: {
    root: ['flex flex-col gap-4'],
    under: ['flex flex-col gap-2'],
    heading: ['text-platform-12 font-semibold text-platform-muted'],
  },
});
