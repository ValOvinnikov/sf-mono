import {
  buttonVariants,
  type TButtonVariants,
} from '@platform/components/shared/button/button-variants';
import { Icon } from '@platform/components/shared/icon';
import { Link } from '@platform/i18n/navigation';
import { ICONS } from '@shinefold/config';
import type { IWithClassName } from '@shinefold/config/types';
import type { ReactNode } from 'react';

export type TLinkButtonProps = IWithClassName & {
  href: string;
  buttonStyle?: Pick<TButtonVariants, 'variant' | 'size' | 'focusGround'>;
  children?: ReactNode;
  ariaLabel?: string;
  hasArrow?: boolean;
};

export const LinkButton = ({
  href,
  buttonStyle,
  children,
  className,
  ariaLabel,
  hasArrow,
}: TLinkButtonProps) => (
  <Link
    href={href}
    className={buttonVariants(buttonStyle).root({ class: className })}
    aria-label={ariaLabel}
  >
    {children}
    {hasArrow && <Icon name={ICONS.ARROW} />}
  </Link>
);
