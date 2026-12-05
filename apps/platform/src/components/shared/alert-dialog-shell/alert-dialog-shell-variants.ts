import { tv } from '@platform/utils/tv/tv';

const PHONE_SHEET_POPUP = [
  'right-0 bottom-0 left-0 max-h-[85dvh]',
  'rounded-t-platform-12 rounded-b-none border-x-0 border-b-0 shadow-platform-sheet',
  'md:rounded-platform md:border md:shadow-platform-lg',
];

export const alertDialogShellVariants = tv({
  slots: {
    popup: [
      'fixed right-4 bottom-4 left-4 z-40 max-h-[calc(100dvh---spacing(8))] overflow-y-auto',
      'md:top-1/2 md:right-auto md:bottom-auto md:left-1/2 md:w-full md:max-w-md md:-translate-x-1/2 md:-translate-y-1/2',
      'grid grid-cols-[minmax(0,1fr)_auto] gap-4 rounded-platform border border-platform-line bg-platform-surface p-6 shadow-platform-lg',
      'break-words',
      'data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
      'transition-opacity duration-base ease-smooth',
    ],
    title: ['col-span-full'],
    close: ['col-start-2 row-start-1 -my-2 -mr-2 self-start'],
    description: ['col-span-full text-platform-13 text-platform-muted'],
    body: ['col-span-full contents *:col-span-full'],
    actions: [
      'col-span-full',
      'flex flex-col-reverse gap-2 *:not-[.sr-only]:w-full',
      'md:flex-row md:flex-wrap md:justify-end md:*:not-[.sr-only]:w-auto',
    ],
  },
  variants: {
    // The explicit rows track the children's order: title, description when given, then the body; actions sit in an implicit row.
    isWide: {
      true: {
        popup: [
          ...PHONE_SHEET_POPUP,
          'grid-rows-[auto_minmax(0,1fr)] overflow-y-hidden md:max-h-[80dvh] md:max-w-3xl',
        ],
        body: [
          '-m-(--platform-focus-ring-width) block min-h-0 overflow-y-auto p-(--platform-focus-ring-width)',
        ],
      },
    },
    hasClose: {
      true: { title: ['col-span-1'] },
    },
    hasDescription: {
      true: {},
    },
    isPhoneSheet: {
      true: {
        popup: [
          ...PHONE_SHEET_POPUP,
          'max-md:pb-safe-6 md:max-h-[calc(100dvh---spacing(8))]',
        ],
      },
    },
  },
  compoundVariants: [
    {
      isWide: true,
      hasDescription: true,
      class: { popup: ['grid-rows-[auto_auto_minmax(0,1fr)]'] },
    },
  ],
});
