import { Menu } from '@base-ui/react/menu';
import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import type { IWithChildren } from '@shinefold/config/react';

export type TIconMenuItemProps = IWithChildren & {
  icon: TRegisteredIconName;
  isDanger?: boolean;
  isDisabled?: boolean;
  onClick: () => void;
};

export const IconMenuItem = ({
  icon,
  isDanger,
  isDisabled,
  onClick,
  children,
}: TIconMenuItemProps) => {
  const { item, itemIcon } = menuSurfaceVariants({ isDanger });

  return (
    <Menu.Item className={item()} disabled={isDisabled} onClick={onClick}>
      <Icon name={icon} className={itemIcon()} />
      {children}
    </Menu.Item>
  );
};
