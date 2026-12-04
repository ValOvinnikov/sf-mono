import { tv } from '@platform/utils/tv/tv';

export const referenceChipVariants = tv({
  slots: {
    root: [
      'flex max-w-full items-center gap-1 rounded-full bg-platform-pill-neutral py-0.5 pr-0.5 pl-2.5',
    ],
    label: ['truncate text-platform-12-5'],
    remove: [
      'relative size-6 rounded-full border-0 bg-transparent md:size-6 lg:size-6 pointer-coarse:size-6',
      "after:absolute after:-inset-2.5 after:content-['']",
    ],
  },
  variants: {
    isDeleted: {
      true: { label: ['text-platform-bad'] },
      false: { label: ['text-platform-text'] },
    },
  },
  defaultVariants: { isDeleted: false },
});
