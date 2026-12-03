import { tv } from '@platform/utils/tv/tv';

export const languageSwitcherItemVariants = tv({
  slots: {
    root: ['items-start'],
    indicator: ['mt-0.5 flex shrink-0 data-[unchecked]:invisible'],
    text: ['flex min-w-0 flex-col gap-0.5'],
    description: [
      'flex flex-col text-platform-12 leading-4 font-normal text-platform-muted',
    ],
  },
});
