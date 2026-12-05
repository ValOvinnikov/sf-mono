'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { ParentMemberTitleContext } from '@platform/components/features/content-editor/fields/sortable-list-field/member-title-context';
import { Button } from '@platform/components/shared/button';
import { IconSoloButton } from '@platform/components/shared/icon-solo-button';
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
import { useId } from 'react';

import { ListRowSummary } from '../list-row-summary/list-row-summary';

import type { TListRowMember } from './list-row-member';
import { listRowVariants } from './list-row-variants';
import { useListRowFocus } from './use-list-row-focus';

type TListRowRemove = {
  label: string;
  onRemove: () => void;
};

type TListRowMode = {
  isReadOnly: boolean;
  isPanelKeptMounted?: boolean;
  isReorderable?: boolean;
};

type TListRowProps = IWithChildren & {
  member: TListRowMember;
  position: { index: number; total: number };
  disclosure: { isOpen: boolean; onOpenChange: (isOpen: boolean) => void };
  remove: TListRowRemove;
  mode: TListRowMode;
};

export const ListRow = ({
  member: {
    key,
    title,
    detail,
    badge,
    problem,
    status,
    isProblemWarning,
    detailIcon,
  },
  position,
  disclosure: { isOpen, onOpenChange },
  remove: { label: removeLabel, onRemove },
  mode: { isReadOnly, isPanelKeptMounted, isReorderable = true },
  children,
}: TListRowProps) => {
  const t = useTranslations('sortableListField');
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
          {!isReadOnly && isReorderable && (
            <SortableRowGrip title={title} {...sortable} />
          )}
          <span className={classes.label()}>
            <span id={titleId} className={classes.title()}>
              {title}
            </span>
            {status}
            {badge && (
              <StatusBadge tone={BADGE_TONE.BRAND}>{badge}</StatusBadge>
            )}
            <ListRowSummary
              text={hasProblem ? problem : detail}
              icon={hasProblem ? undefined : detailIcon}
              className={classes.summary()}
            />
          </span>
          <div className={classes.actions()}>
            {!isReadOnly && isReorderable && (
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
              <IconSoloButton
                ariaLabel={t('closeItem', { title })}
                disclosure={{ isExpanded: isOpen, controls: panelId }}
                icon={ICONS.X}
                onClick={() => onOpenChange(false)}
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
