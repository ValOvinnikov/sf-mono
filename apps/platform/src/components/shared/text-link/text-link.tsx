import { Link } from '@platform/i18n/navigation';
import type { IWithChildren } from '@shinefold/config/react';

import { textLinkVariants } from './text-link-variants';

export type TTextLinkProps = IWithChildren & {
  href: string;
  hasPhoneTapArea?: boolean;
  onNavigate?: () => void;
};

export const TextLink = ({
  href,
  hasPhoneTapArea = false,
  children,
  onNavigate,
}: TTextLinkProps) => (
  <Link
    href={href}
    className={textLinkVariants({ hasPhoneTapArea })}
    onNavigate={onNavigate}
  >
    {children}
  </Link>
);
