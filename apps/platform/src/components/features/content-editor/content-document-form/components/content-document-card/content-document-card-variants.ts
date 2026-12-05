import { tv } from '@platform/utils/tv/tv';

export const contentDocumentCardVariants = tv({
  slots: {
    root: ['overflow-hidden'],
    item: ['before:hidden'],
    trigger: [
      'border-platform-line px-platform-card data-[panel-open]:border-b',
    ],
    panel: [
      'px-platform-card py-4 max-lg:px-platform-card max-lg:py-4 max-md:px-platform-card-phone',
    ],
    fields: [
      'flex flex-col gap-4',
      '[&>*]:border-platform-line',
      '[&>:has(>[data-separated]):not(:first-child)]:border-t',
      '[&>:has(>[data-separated]):not(:first-child)]:pt-4',
      '[&>:has(>[data-separated])+:not(:has(>[data-separated]))]:border-t',
      '[&>:has(>[data-separated])+:not(:has(>[data-separated]))]:pt-4',
    ],
  },
});
