import { tv } from '@platform/utils/tv/tv';

export const pageTreeLineVariants = tv({
  slots: {
    root: [
      'flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-platform-row-y',
      'max-md:min-h-platform-row',
    ],
    leading: ['flex shrink-0 items-center gap-1'],
    main: ['flex min-w-0 flex-1 flex-col gap-0.5'],
    heading: ['flex min-w-0 items-center gap-2'],
    meta: ['flex flex-wrap items-center gap-x-2.5 gap-y-0.5'],
    address: ['font-platform-mono'],
    locked: ['inline-flex items-center gap-1'],
    languages: [
      'shrink-0 text-platform-12-5 text-platform-muted max-md:basis-full',
    ],
    trailing: ['flex shrink-0 items-center gap-2'],
  },
});
