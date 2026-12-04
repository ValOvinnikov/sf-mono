'use client';

import {
  DeleteConfirmDialog,
  type TContentDeletion,
} from '@platform/components/features/content-editor/content-actions-menu/components/delete-confirm-dialog/delete-confirm-dialog';
import { DeleteMenuItem } from '@platform/components/features/content-editor/content-actions-menu/components/delete-menu-item/delete-menu-item';
import { MoreActionsMenu } from '@platform/components/shared/more-actions-menu';
import type { ReactNode } from 'react';

export type TContentActionsMenuProps = {
  label: string;
  deletion?: TContentDeletion;
  isInBar?: boolean;
  children?: ReactNode;
};

export const ContentActionsMenu = ({
  label,
  deletion,
  isInBar,
  children,
}: TContentActionsMenuProps) => {
  const menu = (
    <MoreActionsMenu label={label} isInBar={isInBar}>
      {children}
      {deletion && <DeleteMenuItem />}
    </MoreActionsMenu>
  );

  return deletion ? (
    <DeleteConfirmDialog deletion={deletion}>{menu}</DeleteConfirmDialog>
  ) : (
    menu
  );
};
