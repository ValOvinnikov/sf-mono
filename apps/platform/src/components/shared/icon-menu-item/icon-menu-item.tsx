import { Menu } from '@base-ui/react/menu';
import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import type { IWithChildren } from '@shinefold/config/react';

type TIconMenuItemProps = IWithChildren & {
  icon: TRegisteredIconName;
  isDanger?: boolean;
  isDisabled?: boolean;
  lockedReason?: string;
  onClick: () => void;
};

export const IconMenuItem = ({
  icon,
  isDanger,
  isDisabled,
  lockedReason,
  onClick,
  children,
}: TIconMenuItemProps) => {
  const isLocked = Boolean(lockedReason);
  const { item, itemIcon, itemText, itemReason } = menuSurfaceVariants({
    isDanger: isDanger && !isLocked,
    isLocked,
  });

  return (
    <Menu.Item
      className={item()}
      disabled={isDisabled || isLocked}
      onClick={onClick}
    >
      <Icon name={icon} className={itemIcon()} />
      {lockedReason ? (
        <span className={itemText()}>
          {children}
          <span className={itemReason()}>{lockedReason}</span>
        </span>
      ) : (
        children
      )}
    </Menu.Item>
  );
};
