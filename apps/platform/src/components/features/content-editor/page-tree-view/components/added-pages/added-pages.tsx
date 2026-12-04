'use client';

import { AddedPageGroup } from '@platform/components/features/content-editor/page-tree-view/components/added-page-group/added-page-group';
import type {
  TPageTreeRow,
  TPageTreeTarget,
} from '@platform/utils/page-tree/page-tree';

import { AddedPagesContext } from './added-pages-context';
import { useAddedPages } from './use-added-pages';

export type TAddedPagesProps = {
  forest: TPageTreeRow[];
  target: TPageTreeTarget;
  hasLanguages: boolean;
};

export const AddedPages = ({
  forest,
  target,
  hasLanguages,
}: TAddedPagesProps) => {
  const context = useAddedPages(forest, target, hasLanguages);

  return (
    <AddedPagesContext value={context}>
      <AddedPageGroup parentId={null} rows={context.forest} depth={0} />
    </AddedPagesContext>
  );
};
