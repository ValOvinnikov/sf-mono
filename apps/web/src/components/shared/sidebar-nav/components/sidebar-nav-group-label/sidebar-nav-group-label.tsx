import type { TMaybeUndefined } from '@shinefold/config';
import type { TSidebarNavAriaCurrent } from '@web/components/shared/sidebar-nav/types';
import { SmartLink } from '@web/components/shared/smart-link';

import { sidebarNavGroupLabelVariants } from './sidebar-nav-group-label-variants';

interface ISidebarNavGroupLabelProps {
  id: string;
  label: string;
  href: TMaybeUndefined<string>;
  ariaCurrent: TMaybeUndefined<TSidebarNavAriaCurrent>;
  onNavigate?: () => void;
}

const s = sidebarNavGroupLabelVariants();

export const SidebarNavGroupLabel = ({
  id,
  label,
  href,
  ariaCurrent,
  onNavigate,
}: ISidebarNavGroupLabelProps) =>
  href ? (
    <SmartLink
      id={id}
      href={href}
      className={s.label({ isLink: true, isActive: Boolean(ariaCurrent) })}
      aria-current={ariaCurrent}
      onClick={onNavigate}
    >
      {label}
    </SmartLink>
  ) : (
    <span id={id} className={s.label()}>
      {label}
    </span>
  );
