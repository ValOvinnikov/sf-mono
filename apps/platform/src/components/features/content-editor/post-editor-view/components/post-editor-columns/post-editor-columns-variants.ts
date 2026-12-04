import { tv } from '@platform/utils/tv/tv';

export const postEditorColumnsVariants = tv({
  slots: {
    layout: [
      'flex flex-col gap-6',
      'lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start',
    ],
    writingColumn: [
      'flex min-w-0 flex-col gap-6',
      'lg:sticky lg:top-platform-topbar lg:self-start',
    ],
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
