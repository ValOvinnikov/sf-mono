import { contentColumnClasses } from '@platform/utils/content-column-classes/content-column-classes';
import { tv } from '@platform/utils/tv/tv';

export const shellFrameVariants = tv({
  slots: {
    root: [
      'flex min-h-dvh flex-col bg-platform-bg text-platform-text md:flex-row',
      '[html:has(&)]:scroll-pt-platform-topbar',
    ],
    main: [
      'group/shell-main flex min-h-0 min-w-0 flex-1 flex-col overflow-x-clip',
      'viewport-pinned:sticky viewport-pinned:top-0 viewport-pinned:h-dvh viewport-pinned:self-start viewport-pinned:overflow-hidden',
    ],
    // Spacing sits on the children, so a streamed notice that renders nothing leaves no gap.
    noticeSlot: [
      'w-full max-w-[1180px] px-4 md:px-platform-content',
      'group-has-[[data-shell-wide-content]]/shell-main:max-w-none',
      '*:my-4 md:*:mt-platform-content',
    ],
    content: ['flex-1 outline-none viewport-pinned:min-h-0'],
  },
  variants: {
    // Never cap or clip `root` (the document must scroll to keep `Sidebar` reachable); full-bleed pins `main` to the viewport instead.
    isFullBleed: {
      true: {
        main: ['h-dvh overflow-hidden md:sticky md:top-0 md:self-start'],
        content: ['min-h-0 overflow-hidden'],
      },
      false: {
        content: [
          contentColumnClasses(),
          'flex flex-col has-[[data-shell-wide-content]]:max-w-none',
        ],
      },
    },
  },
  defaultVariants: {
    isFullBleed: false,
  },
});
