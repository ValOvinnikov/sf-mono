import { tv } from '@platform/utils/tv/tv';

export const voiceFieldVariants = tv({
  slots: {
    root: ['flex flex-col gap-2'],
    input: ['h-platform-control-compact px-2.5 py-0'],
    error: ['text-platform-11-5 leading-4 text-platform-bad'],
  },
});
