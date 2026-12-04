import type { TMaybeUndefined } from '@shinefold/config';
import { isUndefined } from '@shinefold/utils/primitives';
import type { TSidebarNavAriaCurrent } from '@web/components/shared/sidebar-nav/types';
import { SmartLink } from '@web/components/shared/smart-link';

import { sidebarNavHeadingVariants } from './sidebar-nav-heading-variants';

interface ISidebarNavHeadingProps {
  label: string;
  href: TMaybeUndefined<string>;
  activeHref: TMaybeUndefined<string>;
  ariaCurrent: TSidebarNavAriaCurrent;
  id?: string;
  onNavigate?: () => void;
}

const s = sidebarNavHeadingVariants();

export const SidebarNavHeading = ({
  label,
  href,
  activeHref,
  ariaCurrent,
  id,
  onNavigate,
}: ISidebarNavHeadingProps) => {
  const isActive = !isUndefined(href) && href === activeHref;

  return (
    <h2 id={id} className={s.heading()}>
      {href ? (
        <SmartLink
          href={href}
          className={s.link({ isActive })}
          aria-current={isActive ? ariaCurrent : undefined}
          onClick={onNavigate}
        >
          {label}
        </SmartLink>
      ) : (
        label
      )}
    </h2>
  );
};
