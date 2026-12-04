import { tv } from '@platform/utils/tv/tv';

export const postEditorColumnsVariants = tv({
  slots: {
    layout: [
      'flex flex-col gap-6',
      'lg:grid lg:flex-1 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start',
    ],
    writingColumn: ['flex min-w-0 flex-col gap-6 lg:self-stretch'],
    sidePanel: ['flex min-w-0 flex-col gap-4'],
  },
  variants: {
    isActive: {
      false: {
        writingColumn: ['max-lg:hidden'],
        sidePanel: ['max-lg:hidden'],
      },
    },
  },
});
