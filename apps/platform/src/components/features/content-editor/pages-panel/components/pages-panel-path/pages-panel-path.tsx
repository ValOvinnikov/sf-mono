import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { findPageTrail } from '@platform/utils/page-tree-placement/page-tree-placement';
import { usePageTreeTitle } from '@platform/utils/use-page-tree-title/use-page-tree-title';

import { pagesPanelPathVariants } from './pages-panel-path-variants';

export type TPagesPanelPathProps = {
  top: TPageTreeRow;
  openId: string;
};

export const PagesPanelPath = ({ top, openId }: TPagesPanelPathProps) => {
  const titleOf = usePageTreeTitle();
  const { list, step } = pagesPanelPathVariants();

  return (
    <ol className={list()}>
      {(findPageTrail([top], openId) ?? [top]).map((row) => (
        <li key={row.id} className={step()}>
          {titleOf(row)}
        </li>
      ))}
    </ol>
  );
};
