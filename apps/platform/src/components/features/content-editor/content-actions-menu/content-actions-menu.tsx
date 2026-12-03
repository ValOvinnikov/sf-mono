'use client';

import { Menu } from '@base-ui/react/menu';
import {
  DeleteConfirmDialog,
  type TContentDeletion,
} from '@platform/components/features/content-editor/content-actions-menu/components/delete-confirm-dialog/delete-confirm-dialog';
import { DeleteMenuItem } from '@platform/components/features/content-editor/content-actions-menu/components/delete-menu-item/delete-menu-item';
import { IconSoloControl } from '@platform/components/shared/icon-solo-control';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { ICONS } from '@shinefold/config';
import type { ReactNode } from 'react';

export type TContentActionsMenuProps = {
  label: string;
  deletion?: TContentDeletion;
  children?: ReactNode;
};

export const ContentActionsMenu = ({
  label,
  deletion,
  children,
}: TContentActionsMenuProps) => {
  const { positioner, popup } = menuSurfaceVariants();

  const menu = (
    <Menu.Root>
      <IconSoloControl
        ariaLabel={label}
        tooltip={label}
        icon={ICONS.MORE}
        isTooltipEndAligned={true}
        control={<Menu.Trigger />}
      />
      <Menu.Portal>
        <Menu.Positioner
          align="end"
          sideOffset={MENU_SIDE_OFFSET}
          className={positioner()}
        >
          <Menu.Popup aria-label={label} className={popup()}>
            {children}
            {deletion && <DeleteMenuItem />}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );

  return deletion ? (
    <DeleteConfirmDialog deletion={deletion}>{menu}</DeleteConfirmDialog>
  ) : (
    menu
  );
};
