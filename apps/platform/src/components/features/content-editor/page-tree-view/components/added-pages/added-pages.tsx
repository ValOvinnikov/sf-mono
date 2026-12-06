'use client';

import { AddedPageGroup } from '@platform/components/features/content-editor/page-tree-view/components/added-page-group/added-page-group';
import type { TShownAddedPages } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-list/use-shown-added-pages';

import { AddedPagesContext } from './added-pages-context';

export type TAddedPagesProps = {
  added: TShownAddedPages;
};

export const AddedPages = ({ added: { context, rows } }: TAddedPagesProps) => (
  <AddedPagesContext value={context}>
    <AddedPageGroup parentId={null} rows={rows} depth={0} />
  </AddedPagesContext>
);
