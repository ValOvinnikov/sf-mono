import {
  GuideTree,
  type TGuideTreeFolding,
} from '@platform/components/features/content-editor/guide-tree';
import { PagesPanelFind } from '@platform/components/features/content-editor/pages-panel/components/pages-panel-find/pages-panel-find';
import { PagesPanelFooter } from '@platform/components/features/content-editor/pages-panel/components/pages-panel-footer/pages-panel-footer';
import type {
  TPagesPanelFind,
  TPagesPanelScroll,
} from '@platform/components/features/content-editor/pages-panel/use-pages-panel';
import { Text } from '@platform/components/shared/text';
import { GUIDE_TREE_ADD_PLACE } from '@platform/constants/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { useTranslations } from 'next-intl';

import { pagesPanelContentVariants } from './pages-panel-content-variants';

export type TPagesPanelContentProps = {
  top: TPageTreeRow;
  shownTop: TPageTreeRow;
  openId: string;
  isFinding: boolean;
  folding: TGuideTreeFolding;
  find: TPagesPanelFind;
  scroll?: TPagesPanelScroll;
};

export const PagesPanelContent = ({
  top,
  shownTop,
  openId,
  isFinding,
  folding,
  find,
  scroll,
}: TPagesPanelContentProps) => {
  const t = useTranslations('pagesPanel');
  const { body } = pagesPanelContentVariants();

  return (
    <>
      <div ref={scroll?.ref} onScroll={scroll?.onScroll} className={body()}>
        {find.isShown && <PagesPanelFind top={top} find={find} />}
        <GuideTree
          top={shownTop}
          view={{
            chosenId: openId,
            addPlace: GUIDE_TREE_ADD_PLACE.CHAPTER,
            isCompact: true,
            isReadOnly: isFinding,
            folding,
          }}
          emptyNote={
            isFinding && <Text variant="supporting">{t('noMatch')}</Text>
          }
        />
      </div>
      <PagesPanelFooter top={top} />
    </>
  );
};
