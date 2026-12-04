'use client';

import {
  DeleteConfirmDialog,
  type TContentDeletion,
} from '@platform/components/features/content-editor/content-actions-menu/components/delete-confirm-dialog/delete-confirm-dialog';
import { DeleteMenuItem } from '@platform/components/features/content-editor/content-actions-menu/components/delete-menu-item/delete-menu-item';
import { MoreActionsMenu } from '@platform/components/shared/more-actions-menu';
import { type ReactNode, useId } from 'react';

export type TContentActionsMenuProps = {
  label: string;
  deletion?: TContentDeletion;
  triggerId?: string;
  children?: ReactNode;
};

export const ContentActionsMenu = ({
  label,
  deletion,
  triggerId,
  children,
}: TContentActionsMenuProps) => {
  const ownTriggerId = useId();
  const menuTriggerId = triggerId ?? ownTriggerId;
  const menu = (
    <MoreActionsMenu label={label} triggerId={menuTriggerId}>
      {children}
      {deletion && <DeleteMenuItem />}
    </MoreActionsMenu>
  );

  return deletion ? (
    <DeleteConfirmDialog deletion={deletion} returnFocusId={menuTriggerId}>
      {menu}
    </DeleteConfirmDialog>
  ) : (
    menu
  );
};
