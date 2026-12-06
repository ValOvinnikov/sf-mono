'use client';

import { useAddedPagesContext } from '@platform/components/features/content-editor/page-tree-view/components/added-pages/added-pages-context';
import { PageTreeActionRow } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-action-row/page-tree-action-row';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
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

  return (
    <PageTreeActionRow depth={depth}>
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
    </PageTreeActionRow>
  );
};
