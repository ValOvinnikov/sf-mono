'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { Icon } from '@platform/components/shared/icon';
import { ICON_SIZE } from '@platform/constants/icon';
import { ICONS } from '@shinefold/config';
import { useTranslations } from 'next-intl';

import { pageTreeToggleVariants } from './page-tree-toggle-variants';

export type TPageTreeToggleProps = {
  title: string;
  isOpen: boolean;
  hasChildren: boolean;
};

export const PageTreeToggle = ({
  title,
  isOpen,
  hasChildren,
}: TPageTreeToggleProps) => {
  const t = useTranslations('pageTree');
  const { button, spacer } = pageTreeToggleVariants();
  const label = t(isOpen ? 'hideChildren' : 'showChildren', { title });

  if (!hasChildren) {
    return <span className={spacer()} aria-hidden={true} />;
  }

  return (
    <Collapsible.Trigger aria-label={label} title={label} className={button()}>
      <Icon
        name={isOpen ? ICONS.CHEVRON_DOWN : ICONS.CHEVRON_RIGHT}
        size={ICON_SIZE.SM}
      />
    </Collapsible.Trigger>
  );
};
