import { listRowVariants } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-row/list-row-variants';
import { tv } from '@platform/utils/tv/tv';

export const moduleSectionRowVariants = tv({
  extend: listRowVariants,
  variants: {
    hasProblem: {
      true: {
        row: ['border-platform-warn/30 bg-platform-warn-weak'],
        summary: ['text-platform-warn'],
      },
    },
  },
});
