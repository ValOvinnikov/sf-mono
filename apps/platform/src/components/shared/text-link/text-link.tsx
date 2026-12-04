import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { ICON_SIZE } from '@platform/constants/icon';
import { Link } from '@platform/i18n/navigation';
import type { ReactNode } from 'react';

import { textLinkIconVariants, textLinkVariants } from './text-link-variants';

export type TTextLinkProps = {
  href: string;
  icon?: TRegisteredIconName;
  children: ReactNode;
};

export const TextLink = ({ href, icon, children }: TTextLinkProps) => (
  <Link href={href} className={textLinkVariants()}>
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
