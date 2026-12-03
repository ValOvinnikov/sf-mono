'use client';

import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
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
};

export const AddSubPage = ({ parentId }: TAddSubPageProps) => {
  const t = useTranslations('pageTree');
  const tList = useTranslations('contentList');
  const { addSubPage, isAdding } = useAddedPagesContext();
  const { root, leading, main } = pageTreeLineVariants();

  return (
    <li>
      <div className={root()}>
        <span className={leading()} aria-hidden={true}>
          <span className={sortableRowGripVariants({ class: 'invisible' })} />
          <span className={pageTreeToggleVariants().spacer()} />
        </span>
        <span className={main()}>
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
      </div>
    </li>
  );
};
