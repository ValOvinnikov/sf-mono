'use client';

import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { pageTreeDepthStyle } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-depth-style';
import { pageTreeLineVariants } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-line/page-tree-line-variants';
import { pageTreeToggleVariants } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-toggle/page-tree-toggle-variants';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import { sortableRowGripVariants } from '@platform/components/shared/sortable-rows/components/sortable-row-grip/sortable-row-grip-variants';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS, SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

export type TAddSubPageProps = {
  parentId: string;
  depth: number;
};

export const AddSubPage = ({ parentId, depth }: TAddSubPageProps) => {
  const t = useTranslations('pageTree');
  const tList = useTranslations('contentList');
  const { addSubPage, isAdding } = useAddedPagesContext();
  const { frame, root, page, leading, heading } = pageTreeLineVariants();

  return (
    <li>
      <div className={frame()} style={pageTreeDepthStyle(depth)}>
        <div className={root()}>
          <span className={page()}>
            <span className={leading()} aria-hidden={true}>
              <span
                className={sortableRowGripVariants({ class: 'invisible' })}
              />
              <span className={pageTreeToggleVariants().spacer()} />
            </span>
            <span className={heading()}>
              <Button
                size={SIZE.XS}
                variant={BUTTON_VARIANT.SECONDARY}
                isPending={isAdding}
                pendingLabel={tList('creating')}
                onClick={() => addSubPage(parentId)}
              >
                <Icon name={ICONS.PLUS} size={ICON_SIZE.SM} />
                {t('addSubPage')}
              </Button>
            </span>
          </span>
        </div>
      </div>
    </li>
  );
};
