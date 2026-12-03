import { Link } from '@platform/i18n/navigation';
import { isFramingRoute } from '@platform/utils/draft-preview-routes/draft-preview-routes';
import type { ReactNode } from 'react';

import { textLinkVariants } from './text-link-variants';

export type TTextLinkProps = {
  href: string;
  children: ReactNode;
};

export const TextLink = ({ href, children }: TTextLinkProps) =>
  isFramingRoute(href) ? (
    <a href={href} className={textLinkVariants()}>
      {children}
    </a>
  ) : (
    <Link href={href} className={textLinkVariants()}>
      {children}
    </Link>
  );
