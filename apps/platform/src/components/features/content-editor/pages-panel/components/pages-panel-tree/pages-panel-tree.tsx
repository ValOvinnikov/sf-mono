import { GuideTreeRow } from '@platform/components/features/content-editor/guide-tree-row';
import { Text } from '@platform/components/shared/text';
import { GUIDE_ROW_KIND } from '@platform/constants/guide';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { usePagesPanelContext } from '../../pages-panel-context';
import { PagesPanelGroup } from '../pages-panel-group/pages-panel-group';

import { pagesPanelTreeVariants } from './pages-panel-tree-variants';

export type TPagesPanelTreeProps = {
  top: TPageTreeRow;
};

export const PagesPanelTree = ({ top }: TPagesPanelTreeProps) => {
  const t = useTranslations('pagesPanel');
  const { openId, isFinding } = usePagesPanelContext();
  const { list } = pagesPanelTreeVariants();

  return (
    <ul className={list()}>
      <li>
        <GuideTreeRow
          page={top}
          kind={GUIDE_ROW_KIND.GUIDE}
          isChosen={top.id === openId}
          isCompact={true}
        />
      </li>
      <li>
        {isFinding && !hasArrayGotItems(top.children) ? (
          <Text variant="supporting">{t('noMatch')}</Text>
        ) : (
          <PagesPanelGroup parent={top} kind={GUIDE_ROW_KIND.CHAPTER} />
        )}
      </li>
    </ul>
  );
};
