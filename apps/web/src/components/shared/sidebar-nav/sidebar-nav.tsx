'use client';

import type { IWithClassName, TMaybeUndefined } from '@shinefold/config';
import { SidebarNavBackLink } from '@web/components/shared/sidebar-nav/components/sidebar-nav-back-link/sidebar-nav-back-link';
import { SidebarNavGroupLabel } from '@web/components/shared/sidebar-nav/components/sidebar-nav-group-label/sidebar-nav-group-label';
import { SidebarNavHeading } from '@web/components/shared/sidebar-nav/components/sidebar-nav-heading/sidebar-nav-heading';
import { SidebarNavList } from '@web/components/shared/sidebar-nav/components/sidebar-nav-list/sidebar-nav-list';
import { usePopover } from '@web/hooks/use-popover';
import { useId } from 'react';

import { sidebarNavVariants } from './sidebar-nav-variants';
import type {
  TSidebarNavAriaCurrent,
  TSidebarNavBackLink,
  TSidebarNavGroup,
  TSidebarNavLink,
} from './types';

interface ISidebarNavProps extends IWithClassName {
  groups: TSidebarNavGroup[];
  activeHref: TMaybeUndefined<string>;
  label: string;
  ariaCurrent: TSidebarNavAriaCurrent;
  heading?: TSidebarNavLink;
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
  heading,
  backLink,
  hasRootItem = false,
  hasBodyFont = false,
  className,
}: ISidebarNavProps) => {
  const groupsId = useId();
  const mobileLabelId = useId();
  const currentItemId = useId();
  const panelId = useId();
  // Plain navigation, not a command menu: no Tab trap, and the panel closes once focus leaves it.
  const { open, toggle, close, triggerRef, panelRef } = usePopover({
    trapFocus: false,
    closeOnFocusOut: true,
  });
  const toAriaCurrent = (href: TMaybeUndefined<string>) =>
    href && href === activeHref ? ariaCurrent : undefined;
  const activeItem = [
    ...(heading ? [heading] : []),
    ...groups.flatMap(({ label: groupLabel, href, items }) => [
      ...(groupLabel && href ? [{ label: groupLabel, href }] : []),
      ...items,
    ]),
  ].find(({ href }) => toAriaCurrent(href));

  const renderContent = (isInPanel: boolean, onNavigate?: () => void) => (
    <>
      {/* A click leaves focus on the link, so `closeOnFocusOut` never fires and `onNavigate` closes the panel instead. */}
      {backLink && (
        <SidebarNavBackLink backLink={backLink} onNavigate={onNavigate} />
      )}
      <SidebarNavHeading
        label={heading?.label ?? label}
        href={heading?.href}
        ariaCurrent={toAriaCurrent(heading?.href)}
        onNavigate={onNavigate}
      />
      <div className={s.groups()}>
        {groups.map(({ label: groupLabel, href, items }, index) => {
          const labelId = `${groupsId}-${String(isInPanel)}-${index}`;

          return (
            <div key={href ?? groupLabel ?? index}>
              {groupLabel && (
                <SidebarNavGroupLabel
                  id={labelId}
                  label={groupLabel}
                  href={href}
                  ariaCurrent={toAriaCurrent(href)}
                  onNavigate={onNavigate}
                />
              )}
              <SidebarNavList
                items={items}
                activeHref={activeHref}
                ariaCurrent={ariaCurrent}
                hasRootItem={hasRootItem}
                hasBodyFont={hasBodyFont}
                labelledBy={groupLabel && labelId}
                isInPanel={isInPanel}
                onNavigate={onNavigate}
              />
            </div>
          );
        })}
      </div>
    </>
  );

  return (
    <nav aria-label={label} className={s.root({ class: className })}>
      <div className={s.desktop()}>{renderContent(false)}</div>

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
          {renderContent(true, close)}
        </div>
      </div>
    </nav>
  );
};
