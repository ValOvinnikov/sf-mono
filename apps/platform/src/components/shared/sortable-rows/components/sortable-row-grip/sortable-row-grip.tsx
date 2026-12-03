'use client';

import { Button as BaseButton } from '@base-ui/react/button';
import type { DraggableSyntheticListeners } from '@dnd-kit/core';
import { Icon } from '@platform/components/shared/icon';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import type { TMaybeNull } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import type { KeyboardEvent } from 'react';

import { sortableRowGripVariants } from './sortable-row-grip-variants';

type TSortableRowGripProps = {
  title: string;
  isHeld: boolean;
  gripRef: (button: TMaybeNull<HTMLButtonElement>) => void;
  gripListeners: DraggableSyntheticListeners;
  onGripKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
};

export const SortableRowGrip = ({
  title,
  isHeld,
  gripRef,
  gripListeners,
  onGripKeyDown,
}: TSortableRowGripProps) => {
  const t = useTranslations('sortableRows');
  const label = t('reorder', { title });

  return (
    <BaseButton
      ref={gripRef}
      {...gripListeners}
      onKeyDown={onGripKeyDown}
      aria-label={label}
      aria-pressed={isHeld}
      title={label}
      className={sortableRowGripVariants()}
    >
      <Icon name={ICONS.GRIP} size={ICON_SIZE.SM} />
    </BaseButton>
  );
};
