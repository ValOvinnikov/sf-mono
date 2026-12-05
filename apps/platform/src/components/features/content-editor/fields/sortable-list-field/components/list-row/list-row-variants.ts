import { SELECTED_STRIPE_CLASSES } from '@platform/utils/selected-choice-classes/selected-choice-classes';
import { tv } from '@platform/utils/tv/tv';

export const listRowVariants = tv({
  slots: {
    row: [
      'relative rounded-platform-control border border-platform-line bg-platform-surface',
      'text-platform-13-5 text-platform-text max-md:text-platform-15',
    ],
    head: [
      'flex min-h-11 items-center gap-2.5 rounded-[inherit] px-3 py-platform-row-y max-md:min-h-platform-row',
    ],
    label: ['flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-0.5'],
    title: ['min-w-0 flex-1 truncate font-medium max-md:basis-full'],
    summary: [
      'min-w-0 truncate text-platform-12-5 text-platform-muted',
      'md:max-w-[45%] md:shrink-0',
    ],
    actions: ['flex shrink-0 items-center gap-1.5'],
    editButton: [],
    closeButton: ['md:hidden'],
    panel: [
      'flex flex-col gap-4 border-t border-platform-line px-3 pt-3 pb-3.5',
    ],
    foot: ['flex justify-end'],
  },
  variants: {
    isOpen: {
      true: {
        row: ['overflow-hidden', SELECTED_STRIPE_CLASSES],
        head: ['rounded-b-none bg-platform-surface-head font-semibold'],
        editButton: ['max-md:hidden'],
      },
    },
    hasProblem: {
      true: {
        row: ['border-platform-bad-line bg-platform-bad-weak'],
        summary: ['text-platform-bad'],
      },
    },
    isProblemWarning: {
      true: {
        row: ['border-platform-warn/30 bg-platform-warn-weak'],
        summary: ['text-platform-warn'],
      },
    },
    isPlaceholder: {
      true: {
        row: [
          'border-dashed border-platform-control-line bg-transparent [&>*]:invisible',
        ],
      },
    },
    isHeld: {
      true: { row: ['border-platform-selected-edge shadow-platform-lg'] },
    },
    isOverlay: {
      true: { row: ['shadow-platform-lg'] },
    },
  },
});
