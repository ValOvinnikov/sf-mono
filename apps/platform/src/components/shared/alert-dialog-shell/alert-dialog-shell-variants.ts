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
      'flex flex-col gap-4 rounded-platform border border-platform-line bg-platform-surface p-6 shadow-platform-lg',
      'break-words',
      'data-[starting-style]:opacity-0 data-[ending-style]:opacity-0',
      'transition-opacity duration-base ease-smooth',
    ],
    title: [],
    close: ['absolute top-4 right-4'],
    description: ['text-platform-13 text-platform-muted'],
    body: ['contents'],
    actions: [
      'flex flex-col-reverse gap-2 *:w-full',
      'md:flex-row md:flex-wrap md:justify-end md:*:w-auto',
    ],
  },
  variants: {
    isWide: {
      true: {
        popup: [
          ...PHONE_SHEET_POPUP,
          'overflow-y-hidden md:max-h-[80dvh] md:max-w-3xl',
        ],
        body: ['block min-h-0 flex-1 overflow-y-auto'],
      },
    },
    hasClose: {
      true: { title: ['pr-10'] },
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
});
