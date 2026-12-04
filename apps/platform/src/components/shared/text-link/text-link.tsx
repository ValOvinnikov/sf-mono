import {
  Icon,
  type TRegisteredIconName,
} from '@platform/components/shared/icon';
import { ICON_SIZE } from '@platform/constants/icon';
import { Link } from '@platform/i18n/navigation';
import { isFramingRoute } from '@platform/utils/draft-preview-routes/draft-preview-routes';
import type { ReactNode } from 'react';

import { textLinkIconVariants, textLinkVariants } from './text-link-variants';

export type TTextLinkProps = {
  href: string;
  icon?: TRegisteredIconName;
  children: ReactNode;
};

export const TextLink = ({ href, icon, children }: TTextLinkProps) => {
  const content = (
    <>
      {icon && (
        <Icon
          name={icon}
          size={ICON_SIZE.SM}
          className={textLinkIconVariants()}
        />
      )}
      {children}
    </>
  );

  return isFramingRoute(href) ? (
    <a href={href} className={textLinkVariants()}>
      {content}
    </a>
  ) : (
    <Link href={href} className={textLinkVariants()}>
      {content}
    </Link>
  );
};
