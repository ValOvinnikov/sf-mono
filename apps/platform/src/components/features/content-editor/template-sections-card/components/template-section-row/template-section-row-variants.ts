import { listRowVariants } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-row/list-row-variants';
import { tv } from '@platform/utils/tv/tv';

export const templateSectionRowVariants = tv({
  extend: listRowVariants,
  slots: {
    row: ['bg-platform-surface-2 text-platform-muted'],
  },
});
