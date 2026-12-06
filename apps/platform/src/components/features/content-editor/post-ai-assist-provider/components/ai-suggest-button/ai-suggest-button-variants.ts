import { AI_SUGGEST_PLACEMENT } from '@platform/constants/ai-assistance';
import { tv } from '@platform/utils/tv/tv';

export const aiSuggestButtonVariants = tv({
  base: [],
  variants: {
    placement: {
      [AI_SUGGEST_PLACEMENT.HEADER]: ['max-md:hidden'],
      [AI_SUGGEST_PLACEMENT.ROW]: ['md:hidden'],
      [AI_SUGGEST_PLACEMENT.CAPTION]: [],
    },
    isEndOfRow: {
      true: ['ml-auto'],
    },
  },
});
