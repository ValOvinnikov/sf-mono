import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import { FOCUS_RING_GROUND } from '@platform/constants/focus-ring';
import { insetFocusRingClasses } from '@platform/utils/focus-ring-classes/focus-ring-classes';
import { tv } from '@platform/utils/tv/tv';

const { positioner, popup } = menuSurfaceVariants();

export const referenceCandidatePopupVariants = tv({
  slots: {
    positioner: [positioner()],
    popup: [
      popup(),
      'max-h-[min(22rem,var(--available-height))] w-[var(--anchor-width)] max-w-[var(--available-width)] overflow-y-auto',
    ],
    status: ['flex px-2 py-2'],
    empty: ['px-2 py-2 text-platform-13-5 text-platform-muted empty:hidden'],
    item: [
      'flex min-h-11 cursor-pointer items-center rounded-platform-control px-2 py-1.5 outline-none',
      'data-[highlighted]:bg-platform-popover-hover data-[selected]:bg-platform-popover-hover',
      insetFocusRingClasses(FOCUS_RING_GROUND.POPOVER_HOVER),
    ],
  },
});
