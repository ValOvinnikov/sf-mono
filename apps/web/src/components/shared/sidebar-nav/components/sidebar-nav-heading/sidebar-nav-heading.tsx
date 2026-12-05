import type { TMaybeUndefined } from '@shinefold/config';
import type { TSidebarNavAriaCurrent } from '@web/components/shared/sidebar-nav/types';
import { SmartLink } from '@web/components/shared/smart-link';

import { sidebarNavHeadingVariants } from './sidebar-nav-heading-variants';

interface ISidebarNavHeadingProps {
  label: string;
  href: TMaybeUndefined<string>;
  ariaCurrent: TMaybeUndefined<TSidebarNavAriaCurrent>;
}

const s = sidebarNavHeadingVariants();

export const SidebarNavHeading = ({
  label,
  href,
  ariaCurrent,
}: ISidebarNavHeadingProps) => (
  <h2 className={s.heading()}>
    {href ? (
      <SmartLink
        href={href}
        className={s.link({ isActive: Boolean(ariaCurrent) })}
        aria-current={ariaCurrent}
      >
        {label}
      </SmartLink>
    ) : (
      label
    )}
  </h2>
);
