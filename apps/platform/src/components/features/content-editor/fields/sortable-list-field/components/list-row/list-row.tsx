'use client';

import { Button as BaseButton } from '@base-ui/react/button';
import { Collapsible } from '@base-ui/react/collapsible';
import { ListRowMoves } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-row-moves/list-row-moves';
import { ParentMemberTitleContext } from '@platform/components/features/content-editor/fields/sortable-list-field/member-title-context';
import type { TListMember } from '@platform/components/features/content-editor/fields/sortable-list-field/use-list-members';
import { Button } from '@platform/components/shared/button';
import { Icon } from '@platform/components/shared/icon';
import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
import { useSortableRow } from '@platform/components/shared/sortable-rows';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS, SIZE } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { listRowVariants } from './list-row-variants';
import { useListRowFocus } from './use-list-row-focus';

type TListRowProps = IWithChildren & {
  member: TListMember;
  position: { index: number; total: number };
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onRemove: () => void;
  isReadOnly: boolean;
};

export const ListRow = ({
  member: { key, title, detail, badge, problem },
  position,
  isOpen,
  onOpenChange,
  onRemove,
  isReadOnly,
  children,
}: TListRowProps) => {
  const t = useTranslations('sortableListField');
  const {
    rowRef,
    rowStyle,
    isPlaceholder,
    isHeld,
    gripRef,
    gripListeners,
    onGripKeyDown,
  } = useSortableRow(key);
  const { panelRef, editRef } = useListRowFocus(isOpen);
  const titleId = useId();
  const panelId = useId();
  const hasProblem = Boolean(problem) && !isOpen;
  const classes = listRowVariants({
    isOpen,
    hasProblem,
    isPlaceholder,
    isHeld,
  });
  const reorderLabel = t('reorder', { title });
  const editLabel =
    (isOpen && t('close')) || (hasProblem && t('fix')) || t('edit');

  return (
    <li ref={rowRef} style={rowStyle} className={classes.row()}>
      <Collapsible.Root open={isOpen} onOpenChange={onOpenChange}>
        <div className={classes.head()}>
          {!isReadOnly && (
            <BaseButton
              ref={gripRef}
              {...gripListeners}
              onKeyDown={onGripKeyDown}
              aria-label={reorderLabel}
              aria-pressed={isHeld}
              title={reorderLabel}
              className={classes.grip()}
            >
              <Icon name={ICONS.GRIP} size={ICON_SIZE.SM} />
            </BaseButton>
          )}
          <span id={titleId} className={classes.title()}>
            {title}
          </span>
          {badge && <StatusBadge tone={BADGE_TONE.BRAND}>{badge}</StatusBadge>}
          {(hasProblem ? problem : detail) && (
            <span className={classes.summary()}>
              {hasProblem ? problem : detail}
            </span>
          )}
          <div className={classes.actions()}>
            {!isReadOnly && (
              <ListRowMoves id={key} title={title} position={position} />
            )}
            <Button
              ref={editRef}
              size={SIZE.XS}
              variant={BUTTON_VARIANT.SECONDARY}
              aria-expanded={isOpen}
              aria-controls={panelId}
              aria-describedby={titleId}
              onClick={() => onOpenChange(!isOpen)}
              className={classes.editButton()}
            >
              {editLabel}
            </Button>
            {isOpen && (
              <IconSoloButton
                ariaLabel={t('close')}
                icon={ICONS.X}
                onClick={() => onOpenChange(false)}
                className={classes.closeButton()}
              />
            )}
          </div>
        </div>
        <Collapsible.Panel id={panelId}>
          <div
            ref={panelRef}
            role="group"
            aria-labelledby={titleId}
            className={classes.panel()}
          >
            <ParentMemberTitleContext value={title}>
              {children}
            </ParentMemberTitleContext>
            {!isReadOnly && (
              <div className={classes.foot()}>
                <Button
                  size={SIZE.XS}
                  variant={BUTTON_VARIANT.SECONDARY}
                  onClick={onRemove}
                >
                  {t('remove')}
                </Button>
              </div>
            )}
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>
    </li>
  );
};
