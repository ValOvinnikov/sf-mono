import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { ICON_SIZE } from '@platform/constants/icon';
import { Link } from '@platform/i18n/navigation';
import type { IWithChildren } from '@shinefold/config/react';

import { textLinkIconVariants, textLinkVariants } from './text-link-variants';

export type TTextLinkProps = IWithChildren & {
  href: string;
  icon?: TRegisteredIconName;
  hasPhoneTapArea?: boolean;
  onNavigate?: () => void;
};

export const TextLink = ({
  href,
  icon,
  hasPhoneTapArea = false,
  children,
  onNavigate,
}: TTextLinkProps) => (
  <Link
    href={href}
    className={textLinkVariants({ hasPhoneTapArea })}
    onNavigate={onNavigate}
  >
    {icon && (
      <Icon
        name={icon}
        size={ICON_SIZE.SM}
        className={textLinkIconVariants()}
      />
    )}
    {children}
  </Link>
);
