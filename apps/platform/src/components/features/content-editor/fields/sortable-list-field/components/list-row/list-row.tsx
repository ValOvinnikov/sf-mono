'use client';

import { Button as BaseButton } from '@base-ui/react/button';
import { Collapsible } from '@base-ui/react/collapsible';
import { ParentMemberTitleContext } from '@platform/components/features/content-editor/fields/sortable-list-field/member-title-context';
import type { TListMember } from '@platform/components/features/content-editor/fields/sortable-list-field/use-list-members';
import { Button } from '@platform/components/shared/button';
import { IconSoloControl } from '@platform/components/shared/icon-solo-control';
import {
  SortableRowGrip,
  SortableRowMoves,
  useSortableRow,
} from '@platform/components/shared/sortable-rows';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { ICONS, SIZE } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useId } from 'react';

import { listRowVariants } from './list-row-variants';
import { useListRowFocus } from './use-list-row-focus';

export type TListRowMember = Pick<
  TListMember,
  'key' | 'title' | 'detail' | 'badge' | 'problem'
> & {
  status?: ReactNode;
  isProblemWarning?: boolean;
};

type TListRowRemove = {
  label: string;
  onRemove: () => void;
};

type TListRowProps = IWithChildren & {
  member: TListRowMember;
  position: { index: number; total: number };
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  remove: TListRowRemove;
  isReadOnly: boolean;
  isPanelKeptMounted?: boolean;
};

export const ListRow = ({
  member: { key, title, detail, badge, problem, status, isProblemWarning },
  position,
  isOpen,
  onOpenChange,
  remove: { label: removeLabel, onRemove },
  isReadOnly,
  isPanelKeptMounted,
  children,
}: TListRowProps) => {
  const t = useTranslations('sortableListField');
  const closeLabel = t('closeItem', { title });
  const sortable = useSortableRow(key);
  const { rowRef, rowStyle, isPlaceholder, isHeld } = sortable;
  const { panelRef, editRef } = useListRowFocus(isOpen);
  const titleId = useId();
  const panelId = useId();
  const hasProblem = Boolean(problem) && !isOpen;
  const classes = listRowVariants({
    isOpen,
    hasProblem,
    isProblemWarning: hasProblem && isProblemWarning,
    isPlaceholder,
    isHeld,
  });
  const editKey =
    (isOpen && 'close') || (hasProblem && !isProblemWarning && 'fix') || 'edit';
  const toggle = {
    'aria-expanded': isOpen,
    'aria-controls': panelId,
  };

  return (
    <li ref={rowRef} style={rowStyle} className={classes.row()}>
      <Collapsible.Root open={isOpen} onOpenChange={onOpenChange}>
        <div className={classes.head()}>
          {!isReadOnly && <SortableRowGrip title={title} {...sortable} />}
          <span id={titleId} className={classes.title()}>
            {title}
          </span>
          {status}
          {badge && <StatusBadge tone={BADGE_TONE.BRAND}>{badge}</StatusBadge>}
          {(hasProblem ? problem : detail) && (
            <span className={classes.summary()}>
              {hasProblem ? problem : detail}
            </span>
          )}
          <div className={classes.actions()}>
            {!isReadOnly && (
              <SortableRowMoves id={key} title={title} position={position} />
            )}
            <Button
              ref={editRef}
              size={SIZE.XS}
              variant={BUTTON_VARIANT.SECONDARY}
              {...toggle}
              aria-label={t(`${editKey}Item`, { title })}
              onClick={() => onOpenChange(!isOpen)}
              className={classes.editButton()}
            >
              {t(editKey)}
            </Button>
            {isOpen && (
              <IconSoloControl
                control={
                  <BaseButton
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => onOpenChange(false)}
                  />
                }
                ariaLabel={closeLabel}
                tooltip={closeLabel}
                icon={ICONS.X}
                className={classes.closeButton()}
              />
            )}
          </div>
        </div>
        <Collapsible.Panel id={panelId} keepMounted={isPanelKeptMounted}>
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
                  {removeLabel}
                </Button>
              </div>
            )}
          </div>
        </Collapsible.Panel>
      </Collapsible.Root>
    </li>
  );
};
