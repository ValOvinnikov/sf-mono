import { tv } from '@platform/utils/tv/tv';

export const contentDocumentCardVariants = tv({
  base: [
    'flex flex-col gap-4',
    '[&>*]:border-platform-line',
    '[&>:has(>[data-separated]):not(:first-child)]:border-t',
    '[&>:has(>[data-separated]):not(:first-child)]:pt-4',
    '[&>:has(>[data-separated])+:not(:has(>[data-separated]))]:border-t',
    '[&>:has(>[data-separated])+:not(:has(>[data-separated]))]:pt-4',
  ],
});
