import type { TMaybeUndefined } from '@shinefold/config';
import { isUndefined } from '@shinefold/utils/primitives';
import { SidebarNavList } from '@web/components/shared/sidebar-nav/components/sidebar-nav-list/sidebar-nav-list';
import type {
  TSidebarNavAriaCurrent,
  TSidebarNavGroup,
} from '@web/components/shared/sidebar-nav/types';
import { SmartLink } from '@web/components/shared/smart-link';
import { useId } from 'react';

import { sidebarNavGroupVariants } from './sidebar-nav-group-variants';

interface ISidebarNavGroupProps {
  group: TSidebarNavGroup;
  activeHref: TMaybeUndefined<string>;
  ariaCurrent: TSidebarNavAriaCurrent;
  hasRootItem: boolean;
  hasBodyFont: boolean;
  isInPanel?: boolean;
  onNavigate?: () => void;
}

const s = sidebarNavGroupVariants();

export const SidebarNavGroup = ({
  group: { label, href, items },
  activeHref,
  ariaCurrent,
  hasRootItem,
  hasBodyFont,
  isInPanel,
  onNavigate,
}: ISidebarNavGroupProps) => {
  const labelId = useId();
  const isActive = !isUndefined(href) && href === activeHref;

  return (
    <div>
      {label && href && (
        <SmartLink
          id={labelId}
          href={href}
          className={s.label({ isLink: true, isActive })}
          aria-current={isActive ? ariaCurrent : undefined}
          onClick={onNavigate}
        >
          {label}
        </SmartLink>
      )}
      {label && !href && (
        <span id={labelId} className={s.label()}>
          {label}
        </span>
      )}
      <SidebarNavList
        items={items}
        activeHref={activeHref}
        ariaCurrent={ariaCurrent}
        hasRootItem={hasRootItem}
        hasBodyFont={hasBodyFont}
        labelledBy={label && labelId}
        isInPanel={isInPanel}
        onNavigate={onNavigate}
      />
    </div>
  );
};
