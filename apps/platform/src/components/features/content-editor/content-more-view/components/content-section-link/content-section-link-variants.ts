import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { focusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

export const contentSectionLinkVariants = tv({
  slots: {
    row: [
      'group flex min-h-16 items-center gap-3.5 rounded-platform-control px-3.5 py-2.5 no-underline',
      'transition-colors duration-base ease-smooth hover:bg-platform-surface-2',
      focusRingClasses(FOCUS_RING_GROUND.SURFACE),
    ],
    icon: [
      'flex size-8 flex-none items-center justify-center rounded-platform-control bg-platform-pill-neutral text-platform-brand-strong',
    ],
    text: ['flex min-w-0 flex-1 flex-col gap-0.5'],
    name: ['text-platform-14 leading-5 font-semibold text-platform-text'],
    description: ['text-platform-13 text-platform-muted'],
    count: ['flex-none text-platform-12 text-platform-muted'],
    chevron: [
      'flex-none text-platform-faint transition-colors duration-base ease-smooth group-hover:text-platform-brand',
    ],
  },
});
