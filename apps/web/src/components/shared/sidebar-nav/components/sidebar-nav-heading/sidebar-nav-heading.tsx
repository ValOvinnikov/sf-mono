import type { TMaybeUndefined } from '@shinefold/config';
import type { TSidebarNavAriaCurrent } from '@web/components/shared/sidebar-nav/types';
import { SmartLink } from '@web/components/shared/smart-link';

import { sidebarNavHeadingVariants } from './sidebar-nav-heading-variants';

interface ISidebarNavHeadingProps {
  label: string;
  href: TMaybeUndefined<string>;
  ariaCurrent: TMaybeUndefined<TSidebarNavAriaCurrent>;
  onNavigate?: () => void;
}

const s = sidebarNavHeadingVariants();

export const SidebarNavHeading = ({
  label,
  href,
  ariaCurrent,
  onNavigate,
}: ISidebarNavHeadingProps) => (
  <h2 className={s.heading()}>
    {href ? (
      <SmartLink
        href={href}
        className={s.link({ isActive: Boolean(ariaCurrent) })}
        aria-current={ariaCurrent}
        onClick={onNavigate}
      >
        {label}
      </SmartLink>
    ) : (
      label
    )}
  </h2>
);
