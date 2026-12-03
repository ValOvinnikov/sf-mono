import {
  buttonVariants,
  type TButtonVariants,
} from '@platform/components/shared/button/button-variants';
import { Icon } from '@platform/components/shared/icon';
import { NewTabHint } from '@platform/components/shared/new-tab-hint';
import { Link } from '@platform/i18n/navigation';
import { ICONS } from '@shinefold/config';
import type { ReactNode } from 'react';

export type TLinkButtonProps = {
  href: string;
  variant?: TButtonVariants['variant'];
  size?: TButtonVariants['size'];
  focusGround?: TButtonVariants['focusGround'];
  children?: ReactNode;
  className?: string;
  ariaLabel?: string;
  hasArrow?: boolean;
  isNewTab?: boolean;
};

export const LinkButton = ({
  href,
  variant,
  size,
  focusGround,
  children,
  className,
  ariaLabel,
  hasArrow,
  isNewTab = false,
}: TLinkButtonProps) => {
  return (
    <Link
      href={href}
      className={buttonVariants({ variant, size, focusGround }).root({
        class: className,
      })}
      aria-label={ariaLabel}
      target={isNewTab ? '_blank' : undefined}
      rel={isNewTab ? 'noopener noreferrer' : undefined}
    >
      {children}
      {isNewTab && (
        <>
          {' '}
          <NewTabHint />
        </>
      )}
      {hasArrow && <Icon name={ICONS.ARROW} />}
    </Link>
  );
};
