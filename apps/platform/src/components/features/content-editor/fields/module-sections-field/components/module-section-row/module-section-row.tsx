'use client';

import type { TModuleSection } from '@platform/components/features/content-editor/fields/module-sections-field/module-section';
import { Button } from '@platform/components/shared/button';
import {
  SortableRowGrip,
  SortableRowMoves,
  useSortableRow,
} from '@platform/components/shared/sortable-rows';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { moduleSectionRowVariants } from './module-section-row-variants';

type TModuleSectionRowProps = {
  section: TModuleSection;
  position: { index: number; total: number };
  onRemove: () => void;
  isReadOnly: boolean;
};

export const ModuleSectionRow = ({
  section: { key, title, kindName, useCount, problem },
  position,
  onRemove,
  isReadOnly,
}: TModuleSectionRowProps) => {
  const t = useTranslations('moduleSectionsField');
  const {
    rowRef,
    rowStyle,
    isPlaceholder,
    isHeld,
    gripRef,
    gripListeners,
    onGripKeyDown,
  } = useSortableRow(key);
  const titleId = useId();
  const classes = moduleSectionRowVariants({
    hasProblem: Boolean(problem),
    isPlaceholder,
    isHeld,
  });

  return (
    <li ref={rowRef} style={rowStyle} className={classes.row()}>
      <div className={classes.head()}>
        {!isReadOnly && (
          <SortableRowGrip
            title={title}
            isHeld={isHeld}
            gripRef={gripRef}
            gripListeners={gripListeners}
            onGripKeyDown={onGripKeyDown}
          />
        )}
        <span id={titleId} className={classes.title()}>
          {title}
        </span>
        {!problem && useCount > 0 ? (
          <StatusBadge tone={BADGE_TONE.BRAND}>
            {t('usedOn', { count: useCount })}
          </StatusBadge>
        ) : (
          <span className={classes.summary()}>{problem ?? kindName}</span>
        )}
        {!isReadOnly && (
          <div className={classes.actions()}>
            <SortableRowMoves id={key} title={title} position={position} />
            <Button
              size={SIZE.XS}
              variant={BUTTON_VARIANT.SECONDARY}
              aria-describedby={titleId}
              onClick={onRemove}
            >
              {t('remove')}
            </Button>
          </div>
        )}
      </div>
    </li>
  );
};
