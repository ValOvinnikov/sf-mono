import { tv } from '@platform/utils/tv/tv';

export const tableCellVariants = tv({
  slots: {
    cell: [
      'min-w-32 border border-platform-line p-0 align-top',
      'text-left text-platform-13-5 text-platform-text',
    ],
    view: [
      'block min-h-9 w-full cursor-text px-2.5 py-2 text-left',
      'outline-hidden focus-visible:bg-platform-selected-tint',
    ],
    name: ['sr-only'],
    editor: ['p-1'],
  },
  variants: {
    isHeader: {
      true: { cell: ['bg-platform-surface-2 font-semibold'] },
    },
    isSelected: {
      true: {
        cell: [
          'bg-platform-selected-tint',
          'outline-2 -outline-offset-2 outline-platform-selected-edge',
        ],
      },
    },
  },
});
