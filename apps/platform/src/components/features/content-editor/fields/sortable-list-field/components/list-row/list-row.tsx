'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { ListRowSummary } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-row-summary/list-row-summary';
import { ListRowToggle } from '@platform/components/features/content-editor/fields/sortable-list-field/components/list-row-toggle/list-row-toggle';
import { ParentMemberTitleContext } from '@platform/components/features/content-editor/fields/sortable-list-field/member-title-context';
import { Button } from '@platform/components/shared/button';
import {
  SortableRowGrip,
  SortableRowMoves,
  useSortableRow,
} from '@platform/components/shared/sortable-rows';
import { StatusBadge } from '@platform/components/shared/status-badge';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import { BADGE_TONE } from '@platform/constants/badge-tone';
import { BUTTON_VARIANT } from '@platform/constants/button';
import { SIZE } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import { useId } from 'react';

import type { TListRowMember } from './list-row-member';
import { listRowVariants } from './list-row-variants';
import { useListRowFocus } from './use-list-row-focus';

type TListRowMode = {
  isReadOnly: boolean;
  isPanelKeptMounted?: boolean;
  isReorderable?: boolean;
  isOpenable?: boolean;
  hasInlinePanel?: boolean;
};

type TListRowProps = IWithChildren & {
  member: TListRowMember;
  position: { index: number; total: number };
  disclosure: { isOpen: boolean; onOpenChange: (isOpen: boolean) => void };
  remove: { label: string; onRemove: () => void };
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
    glyph,
  },
  position,
  disclosure: { isOpen, onOpenChange },
  remove: { label: removeLabel, onRemove },
  mode: {
    isReadOnly,
    isPanelKeptMounted,
    isReorderable = true,
    isOpenable = true,
    hasInlinePanel = true,
  },
  children,
}: TListRowProps) => {
  const sortable = useSortableRow(key);
  const { rowRef, rowStyle, isPlaceholder, isHeld } = sortable;
  const { panelRef, editRef } = useListRowFocus(isOpen);
  const titleId = useId();
  const panelId = useId();
  const hasProblem = Boolean(problem) && !isOpen;
  const isInlineOpen = isOpen && hasInlinePanel;
  const classes = listRowVariants({
    isOpen: isInlineOpen,
    hasProblem,
    isProblemWarning: hasProblem && isProblemWarning,
    isPlaceholder,
    isHeld,
  });
  const editKey =
    (isInlineOpen && 'close') ||
    (hasProblem && !isProblemWarning && 'fix') ||
    'edit';

  return (
    <li ref={rowRef} style={rowStyle} className={classes.row()}>
      <Collapsible.Root open={isOpen} onOpenChange={onOpenChange}>
        <div className={classes.head()}>
          {!isReadOnly && isReorderable && (
            <SortableRowGrip title={title} {...sortable} />
          )}
          {glyph}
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
            {isOpenable && (
              <ListRowToggle
                title={title}
                panelId={hasInlinePanel ? panelId : undefined}
                editKey={editKey}
                editRef={editRef}
                disclosure={{ isOpen: isInlineOpen, onOpenChange }}
                classNames={{
                  edit: classes.editButton(),
                  close: classes.closeButton(),
                }}
              />
            )}
          </div>
        </div>
        {hasInlinePanel && (
          <Collapsible.Panel id={panelId} keepMounted={isPanelKeptMounted}>
            <div
              ref={panelRef}
              role={ARIA_ROLE.GROUP}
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
        )}
      </Collapsible.Root>
    </li>
  );
};
