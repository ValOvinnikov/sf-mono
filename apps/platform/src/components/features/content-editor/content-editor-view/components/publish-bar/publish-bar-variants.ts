import { tv } from '@platform/utils/tv/tv';

export const publishBarVariants = tv({
  base: [
    'sticky bottom-0 z-20 -mx-4 -mb-4 grid auto-cols-fr grid-flow-col gap-2',
    'border-t border-platform-line bg-platform-surface shadow-platform-unsaved',
    'px-4 pt-3 pb-[calc(--spacing(4)+env(safe-area-inset-bottom))]',
    'md:hidden',
  ],
});
