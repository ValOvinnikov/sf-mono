'use client';

import { Menu } from '@base-ui/react/menu';
import { IconSoloControl } from '@platform/components/shared/icon-solo-control';
import {
  MENU_SIDE_OFFSET,
  menuSurfaceVariants,
} from '@platform/components/shared/menu-surface';
import { ICON_SOLO_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';
import type { IWithClassName } from '@shinefold/config/types';
import type { Ref } from 'react';

type TMoreActionsMenuProps = IWithChildren &
  IWithClassName & {
    label: string;
    isInBar?: boolean;
    triggerId?: string;
    triggerRef?: Ref<HTMLButtonElement>;
  };

export const MoreActionsMenu = ({
  label,
  isInBar,
  triggerId,
  triggerRef,
  children,
  className,
}: TMoreActionsMenuProps) => {
  const { positioner, popup } = menuSurfaceVariants();

  return (
    <Menu.Root>
      <IconSoloControl
        ariaLabel={label}
        tooltip={label}
        icon={isInBar ? ICONS.MORE_VERTICAL : ICONS.MORE}
        isTooltipEndAligned={true}
        size={isInBar ? ICON_SOLO_SIZE.BAR : undefined}
        control={<Menu.Trigger id={triggerId} ref={triggerRef} />}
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
