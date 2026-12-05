import { AI_SUGGEST_PLACEMENT } from '@platform/constants/ai-assistance';
import { tv } from '@platform/utils/tv/tv';

export const aiSuggestButtonVariants = tv({
  base: ['min-w-[104px] md:min-w-[104px]'],
  variants: {
    placement: {
      [AI_SUGGEST_PLACEMENT.HEADER]: ['max-md:hidden'],
      [AI_SUGGEST_PLACEMENT.ROW]: ['md:hidden'],
    },
    isEndOfRow: {
      true: ['ml-auto'],
    },
  },
});
