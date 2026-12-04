import { Link } from '@platform/i18n/navigation';
import type { ReactNode } from 'react';

import { textLinkVariants } from './text-link-variants';

export type TTextLinkProps = {
  href: string;
  hasPhoneTapArea?: boolean;
  children: ReactNode;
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
