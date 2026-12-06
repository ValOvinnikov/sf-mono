'use client';

import { Menu } from '@base-ui/react/menu';
import { menuSurfaceVariants } from '@platform/components/shared/menu-surface';
import { Link } from '@platform/i18n/navigation';
import { useTranslations } from 'next-intl';

export type TOpenGuideItemProps = {
  href: string;
};

export const OpenGuideItem = ({ href }: TOpenGuideItemProps) => {
  const tGuide = useTranslations('guide');

  return (
    <Menu.LinkItem
      closeOnClick={true}
      className={menuSurfaceVariants().item()}
      render={<Link href={href} />}
    >
      {tGuide('openGuide')}
    </Menu.LinkItem>
  );
};
