'use client';

import type { IWithClassName, TMaybeUndefined } from '@shinefold/config';
import { isUndefined } from '@shinefold/utils/primitives';
import { SidebarNavBackLink } from '@web/components/shared/sidebar-nav/components/sidebar-nav-back-link/sidebar-nav-back-link';
import { SidebarNavGroup } from '@web/components/shared/sidebar-nav/components/sidebar-nav-group/sidebar-nav-group';
import { SidebarNavHeading } from '@web/components/shared/sidebar-nav/components/sidebar-nav-heading/sidebar-nav-heading';
import { usePopover } from '@web/hooks/use-popover';
import { useId } from 'react';

import { sidebarNavVariants } from './sidebar-nav-variants';
import type {
  TSidebarNavAriaCurrent,
  TSidebarNavBackLink,
  TSidebarNavGroup,
} from './types';

interface ISidebarNavProps extends IWithClassName {
  groups: TSidebarNavGroup[];
  activeHref: TMaybeUndefined<string>;
  label: string;
  ariaCurrent: TSidebarNavAriaCurrent;
  labelHref?: string;
  backLink?: TSidebarNavBackLink;
  hasRootItem?: boolean;
  hasBodyFont?: boolean;
}

const s = sidebarNavVariants();

export const SidebarNav = ({
  groups,
  activeHref,
  label,
  ariaCurrent,
  labelHref,
  backLink,
  hasRootItem = false,
  hasBodyFont = false,
  className,
}: ISidebarNavProps) => {
  const labelId = useId();
  const mobileLabelId = useId();
  const currentItemId = useId();
  const panelId = useId();
  // Plain navigation, not a command menu: no Tab trap, and the panel closes once focus leaves it.
  const { open, toggle, close, triggerRef, panelRef } = usePopover({
    trapFocus: false,
    closeOnFocusOut: true,
  });
  const activeItem = [
    { label, href: labelHref },
    ...groups.flatMap(({ label: groupLabel, href, items }) => [
      { label: groupLabel, href },
      ...items,
    ]),
  ].find(({ href }) => !isUndefined(href) && href === activeHref);

  return (
    <nav aria-labelledby={labelId} className={s.root({ class: className })}>
      <div className={s.desktop()}>
        {backLink && <SidebarNavBackLink backLink={backLink} />}
        <SidebarNavHeading
          id={labelId}
          label={label}
          href={labelHref}
          activeHref={activeHref}
          ariaCurrent={ariaCurrent}
        />
        <div className={s.groups()}>
          {groups.map((group) => (
            <SidebarNavGroup
              key={group.label ?? ''}
              group={group}
              activeHref={activeHref}
              ariaCurrent={ariaCurrent}
              hasRootItem={hasRootItem}
              hasBodyFont={hasBodyFont}
            />
          ))}
        </div>
      </div>

      <div className={s.mobile()}>
        <div className={s.selectorRow()}>
          <span id={mobileLabelId} className={s.mobileLabel()}>
            {label}
          </span>
          <button
            ref={triggerRef}
            type="button"
            className={s.toggle()}
            aria-expanded={open}
            aria-controls={panelId}
            aria-labelledby={`${mobileLabelId} ${currentItemId}`}
            onClick={toggle}
          >
            <span id={currentItemId} className={s.toggleLabel()}>
              {activeItem?.label}
            </span>
            <span aria-hidden={true} className={s.chevron({ open })} />
          </button>
        </div>
        <div ref={panelRef} id={panelId} hidden={!open} className={s.panel()}>
          {/* A click leaves focus on the link, so `closeOnFocusOut` never fires and `onNavigate` closes the panel instead. */}
          {backLink && (
            <SidebarNavBackLink backLink={backLink} onNavigate={close} />
          )}
          <SidebarNavHeading
            label={label}
            href={labelHref}
            activeHref={activeHref}
            ariaCurrent={ariaCurrent}
            onNavigate={close}
          />
          <div className={s.groups()}>
            {groups.map((group) => (
              <SidebarNavGroup
                key={group.label ?? ''}
                group={group}
                activeHref={activeHref}
                ariaCurrent={ariaCurrent}
                hasRootItem={hasRootItem}
                hasBodyFont={hasBodyFont}
                isInPanel={true}
                onNavigate={close}
              />
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};
