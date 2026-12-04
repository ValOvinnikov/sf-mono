import {
  useSortableRow,
  useSortableRows,
} from '@platform/components/shared/sortable-rows';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';

import { pageSiblingRowVariants } from './page-sibling-row-variants';

export const usePageSiblingRow = (row: TPageTreeRow) => {
  const { nestTargetId } = useSortableRows();
  const {
    rowRef,
    rowStyle,
    isPlaceholder,
    isHeld,
    gripRef,
    gripListeners,
    onGripKeyDown,
  } = useSortableRow(row.id);
  const title = usePageTreeTitle()(row);
  const isMovingHere = nestTargetId === row.id;

  return {
    title,
    isMovingHere,
    rowRef,
    rowStyle,
    classes: pageSiblingRowVariants({ isPlaceholder, isHeld, isMovingHere }),
    grip: { title, isHeld, gripRef, gripListeners, onGripKeyDown },
  };
};
