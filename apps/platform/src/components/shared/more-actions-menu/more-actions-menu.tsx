'use client';

import { Menu } from '@base-ui/react/menu';
import { IconSoloControl } from '@platform/components/shared/icon-solo-control';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { ICONS } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import type { IWithClassName } from '@shinefold/config/types';

type TMoreActionsMenuProps = IWithChildren &
  IWithClassName & {
    label: string;
    triggerId?: string;
  };

export const MoreActionsMenu = ({
  label,
  triggerId,
  children,
  className,
}: TMoreActionsMenuProps) => {
  const { positioner, popup } = menuSurfaceVariants();

  return (
    <Menu.Root>
      <IconSoloControl
        ariaLabel={label}
        tooltip={label}
        icon={ICONS.MORE}
        isTooltipEndAligned={true}
        control={<Menu.Trigger id={triggerId} />}
        className={className}
      />
      <Menu.Portal>
        <Menu.Positioner
          align="end"
          sideOffset={MENU_SIDE_OFFSET}
          className={positioner()}
        >
          <Menu.Popup aria-label={label} className={popup()}>
            {children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
};
