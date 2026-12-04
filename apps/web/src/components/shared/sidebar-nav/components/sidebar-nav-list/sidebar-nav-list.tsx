import type { TMaybeUndefined } from '@shinefold/config';
import { SidebarNavLink } from '@web/components/shared/sidebar-nav/components/sidebar-nav-list/components/sidebar-nav-link/sidebar-nav-link';
import type {
  TSidebarNavAriaCurrent,
  TSidebarNavItem,
} from '@web/components/shared/sidebar-nav/types';

import { sidebarNavListVariants } from './sidebar-nav-list-variants';

interface ISidebarNavListProps {
  items: TSidebarNavItem[];
  activeHref: TMaybeUndefined<string>;
  ariaCurrent: TSidebarNavAriaCurrent;
  hasRootItem: boolean;
  hasBodyFont: boolean;
  labelledBy?: string;
  isInPanel?: boolean;
  onNavigate?: () => void;
}

const s = sidebarNavListVariants();

export const SidebarNavList = ({
  items,
  activeHref,
  ariaCurrent,
  hasRootItem,
  hasBodyFont,
  labelledBy,
  isInPanel = false,
  onNavigate,
}: ISidebarNavListProps) => (
  <ol aria-labelledby={labelledBy} className={s.list({ hasBodyFont })}>
    {items.map((item) => {
      const isNested = item.level === 2;
      const isActive = item.href === activeHref;

      return (
        <li key={item.href}>
          <SidebarNavLink
            link={item}
            ariaCurrent={isActive ? ariaCurrent : undefined}
            className={s.link({
              isActive,
              isNested,
              isRoot: hasRootItem && !isNested,
              isInPanel,
            })}
            onNavigate={onNavigate}
          />
        </li>
      );
    })}
  </ol>
);
