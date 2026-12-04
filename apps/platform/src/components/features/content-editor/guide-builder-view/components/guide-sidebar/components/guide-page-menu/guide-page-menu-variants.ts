import { tv } from '@platform/utils/tv/tv';

export const guidePageMenuVariants = tv({
  slots: {
    chevron: ['ml-auto flex-none text-platform-muted'],
    unavailable: ['cursor-default'],
    body: ['flex min-w-0 flex-col'],
    reason: ['text-platform-12 leading-4 font-normal text-platform-muted'],
  },
});
