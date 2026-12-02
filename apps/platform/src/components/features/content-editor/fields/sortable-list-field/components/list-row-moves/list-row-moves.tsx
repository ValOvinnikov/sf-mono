'use client';

import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
import { useSortableRows } from '@platform/components/shared/sortable-rows';
import { ICONS } from '@shinefold/config';
import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { listRowMovesVariants } from './list-row-moves-variants';

type TListRowMovesProps = {
  id: string;
  title: string;
  position: { index: number; total: number };
};

type TMoveFocus = { isUp: boolean };

export const ListRowMoves = ({
  id,
  title,
  position: { index, total },
}: TListRowMovesProps) => {
  const t = useTranslations('sortableListField');
  const { move } = useSortableRows();
  const upRef = useRef<TMaybeNull<HTMLButtonElement>>(null);
  const downRef = useRef<TMaybeNull<HTMLButtonElement>>(null);
  const [moveFocus, setMoveFocus] = useState<TMaybeUndefined<TMoveFocus>>();
  const lastIndex = total - 1;
  const moveUp = t('moveUp', { title });
  const moveDown = t('moveDown', { title });

  useEffect(() => {
    if (moveFocus) {
      (moveFocus.isUp ? upRef : downRef).current?.focus();
    }
  }, [moveFocus]);

  const handleMove = (offset: number) => {
    const to = index + offset;
    const isAtEnd = to === 0 || to === lastIndex;

    move(id, offset);
    setMoveFocus({ isUp: isAtEnd ? offset > 0 : offset < 0 });
  };

  return (
    <div className={listRowMovesVariants()}>
      <IconSoloButton
        ref={upRef}
        ariaLabel={moveUp}
        icon={ICONS.ARROW_UP}
        isDisabled={index === 0}
        onClick={() => handleMove(-1)}
      />
      <IconSoloButton
        ref={downRef}
        ariaLabel={moveDown}
        icon={ICONS.ARROW_DOWN}
        isDisabled={index === lastIndex}
        onClick={() => handleMove(1)}
        tooltip={{ isEndAligned: true }}
      />
    </div>
  );
};
