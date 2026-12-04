import { Link } from '@platform/i18n/navigation';
import type { TControlAria } from '@shinefold/config';
import type { IWithChildren } from '@shinefold/config/react';

import { textLinkVariants } from './text-link-variants';

export type TTextLinkProps = IWithChildren & {
  href: string;
  hasPhoneTapArea?: boolean;
  onNavigate?: () => void;
  aria?: Pick<TControlAria, 'label'>;
};

export const TextLink = ({
  href,
  hasPhoneTapArea = false,
  children,
  onNavigate,
  aria,
}: TTextLinkProps) => (
  <Link
    href={href}
    className={textLinkVariants({ hasPhoneTapArea })}
    onNavigate={onNavigate}
    aria-label={aria?.label}
  >
    {children}
  </Link>
);
