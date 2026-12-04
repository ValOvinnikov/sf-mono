import { Link } from '@platform/i18n/navigation';
import type { IWithChildren } from '@shinefold/config/react';

import { textLinkVariants } from './text-link-variants';

export type TTextLinkProps = IWithChildren & {
  href: string;
  hasPhoneTapArea?: boolean;
};

export const TextLink = ({
  href,
  hasPhoneTapArea = false,
  children,
}: TTextLinkProps) => (
  <Link href={href} className={textLinkVariants({ hasPhoneTapArea })}>
    {children}
  </Link>
);
