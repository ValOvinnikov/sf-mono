'use client';

import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
import { useSortableRows } from '@platform/components/shared/sortable-rows';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { listRowMovesVariants } from './list-row-moves-variants';

type TListRowMovesProps = {
  id: string;
  title: string;
  isFirst: boolean;
  isLast: boolean;
};

export const ListRowMoves = ({
  id,
  title,
  isFirst,
  isLast,
}: TListRowMovesProps) => {
  const t = useTranslations('sortableListField');
  const { move } = useSortableRows();
  const moveUp = t('moveUp', { title });
  const moveDown = t('moveDown', { title });

  return (
    <div className={listRowMovesVariants()}>
      <IconSoloButton
        ariaLabel={moveUp}
        tooltip={moveUp}
        icon={ICONS.ARROW_UP}
        isDisabled={isFirst}
        onClick={() => move(id, -1)}
      />
      <IconSoloButton
        ariaLabel={moveDown}
        tooltip={moveDown}
        icon={ICONS.ARROW_DOWN}
        isDisabled={isLast}
        onClick={() => move(id, 1)}
        isTooltipEndAligned={true}
      />
    </div>
  );
};
