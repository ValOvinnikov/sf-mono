import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import type { TMaybeNull } from '@shinefold/config/types';
import type { RefObject, UIEvent } from 'react';

import { PagesPanelFind } from '../pages-panel-find/pages-panel-find';
import { PagesPanelFooter } from '../pages-panel-footer/pages-panel-footer';
import { PagesPanelTree } from '../pages-panel-tree/pages-panel-tree';

import { pagesPanelContentVariants } from './pages-panel-content-variants';

type TPagesPanelContentFind = {
  isShown: boolean;
  query: string;
  onQueryChange: (query: string) => void;
};

type TPagesPanelContentScroll = {
  ref: RefObject<TMaybeNull<HTMLDivElement>>;
  onScroll: (event: UIEvent<HTMLDivElement>) => void;
};

export type TPagesPanelContentProps = {
  top: TPageTreeRow;
  shownTop: TPageTreeRow;
  topTitle: string;
  find: TPagesPanelContentFind;
  scroll?: TPagesPanelContentScroll;
};

export const PagesPanelContent = ({
  top,
  shownTop,
  topTitle,
  find: { isShown: isFindShown, query, onQueryChange },
  scroll,
}: TPagesPanelContentProps) => {
  const { body } = pagesPanelContentVariants();

  return (
    <>
      <div ref={scroll?.ref} onScroll={scroll?.onScroll} className={body()}>
        {isFindShown && (
          <PagesPanelFind
            topTitle={topTitle}
            query={query}
            onQueryChange={onQueryChange}
          />
        )}
        <PagesPanelTree top={shownTop} />
      </div>
      <PagesPanelFooter top={top} />
    </>
  );
};
