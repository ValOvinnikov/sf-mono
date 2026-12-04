import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { NewTabHint } from '@platform/components/shared/new-tab-hint';
import { ICON_SIZE } from '@platform/constants/icon';
import { NEW_TAB_LINK_REL } from '@platform/constants/new-tab-link';
import { Link } from '@platform/i18n/navigation';
import type { IWithChildren } from '@shinefold/config/react';

import { textLinkIconVariants, textLinkVariants } from './text-link-variants';

export type TTextLinkProps = IWithChildren & {
  href: string;
  icon?: TRegisteredIconName;
  hasPhoneTapArea?: boolean;
  isNewTab?: boolean;
  ariaDescribedBy?: string;
  isPlain?: boolean;
  onNavigate?: () => void;
};

export const TextLink = ({
  href,
  icon,
  hasPhoneTapArea = false,
  isNewTab = false,
  ariaDescribedBy,
  isPlain = false,
  children,
  onNavigate,
}: TTextLinkProps) => (
  <Link
    href={href}
    className={textLinkVariants({ hasPhoneTapArea, isPlain })}
    onNavigate={onNavigate}
    aria-describedby={ariaDescribedBy}
    {...(isNewTab && {
      target: '_blank',
      rel: NEW_TAB_LINK_REL.NOOPENER_NOREFERRER,
    })}
  >
    {icon && (
      <Icon
        name={icon}
        size={ICON_SIZE.SM}
        className={textLinkIconVariants()}
      />
    )}
    {children}
    {isNewTab && (
      <>
        {' '}
        <NewTabHint />
      </>
    )}
  </Link>
);
