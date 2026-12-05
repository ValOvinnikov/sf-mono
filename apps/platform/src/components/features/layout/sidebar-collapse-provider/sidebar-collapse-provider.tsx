'use client';

import { SIDEBAR_COLLAPSED_COOKIE } from '@platform/utils/sidebar-collapsed-cookie/sidebar-collapsed-cookie';
import { usePersistentFlag } from '@platform/utils/use-persistent-flag/use-persistent-flag';
import type { TMaybeUndefined } from '@shinefold/config';
import { createContext, useContext, type ReactNode } from 'react';

import { sidebarCollapseProviderVariants } from './sidebar-collapse-provider-variants';

type TSidebarCollapseContextValue = {
  isCollapsed: boolean;
  toggle: () => void;
};

const SidebarCollapseContext =
  createContext<TMaybeUndefined<TSidebarCollapseContextValue>>(undefined);

export type TSidebarCollapseProviderProps = {
  isInitiallyCollapsed: boolean;
  children: ReactNode;
};

// This state, not the cookie, is authoritative: a layout never re-renders on client navigation.
export const SidebarCollapseProvider = ({
  isInitiallyCollapsed,
  children,
}: TSidebarCollapseProviderProps) => {
  const [isCollapsed, setIsCollapsed] = usePersistentFlag(
    SIDEBAR_COLLAPSED_COOKIE,
    isInitiallyCollapsed,
  );

  const toggle = () => setIsCollapsed(!isCollapsed);

  return (
    <SidebarCollapseContext.Provider value={{ isCollapsed, toggle }}>
      <div
        data-collapsed={isCollapsed || undefined}
        data-testid="sidebar-collapse-root"
        className={sidebarCollapseProviderVariants()}
      >
        {children}
      </div>
    </SidebarCollapseContext.Provider>
  );
};

export const useSidebarCollapse = (): TSidebarCollapseContextValue => {
  const context = useContext(SidebarCollapseContext);
  if (!context) {
    throw new Error(
      'useSidebarCollapse must be used within a SidebarCollapseProvider',
    );
  }
  return context;
};
