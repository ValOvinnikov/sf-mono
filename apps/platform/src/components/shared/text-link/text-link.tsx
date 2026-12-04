import { Link } from '@platform/i18n/navigation';
import type { ReactNode } from 'react';

import { textLinkVariants } from './text-link-variants';

export type TTextLinkProps = {
  href: string;
  children: ReactNode;
  onNavigate?: () => void;
};

export const TextLink = ({ href, children, onNavigate }: TTextLinkProps) => (
  <Link href={href} className={textLinkVariants()} onNavigate={onNavigate}>
    {children}
  </Link>
);
