'use client';

import { PageTreeActionRow } from '@platform/components/features/content-editor/page-tree-view/components/page-tree-action-row/page-tree-action-row';
import { Button } from '@platform/components/shared/button';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';

export type TShowMoreRowProps = {
  depth: number;
  onShowMore: () => void;
};

export const ShowMoreRow = ({ depth, onShowMore }: TShowMoreRowProps) => {
  const t = useTranslations('pageTree');

  return (
    <PageTreeActionRow depth={depth}>
      <Button
        size={SIZE.XS}
        variant={BUTTON_VARIANT.SECONDARY}
        onClick={onShowMore}
      >
        {t('showMore')}
      </Button>
    </PageTreeActionRow>
  );
};
