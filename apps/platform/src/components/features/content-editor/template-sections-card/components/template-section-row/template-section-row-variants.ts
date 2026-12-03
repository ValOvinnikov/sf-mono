import { tv } from '@platform/utils/tv/tv';

export const templateSectionRowVariants = tv({
  slots: {
    row: [
      'flex min-h-11 items-center gap-2.5 rounded-platform-control border border-platform-line px-3 py-platform-row-y',
      'bg-platform-surface-2 text-platform-13-5 text-platform-muted max-md:min-h-platform-row max-md:text-platform-15',
    ],
    title: ['min-w-0 flex-1 truncate font-medium'],
    detail: ['max-w-[45%] shrink-0 truncate text-platform-12-5'],
  },
});
