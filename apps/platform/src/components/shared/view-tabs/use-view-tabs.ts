import { MEDIA_QUERY } from '@platform/constants/media-query';
import {
  EDIT_PREVIEW_VIEWS,
  type TEditPreviewView,
  type TView,
  type TViewPair,
  type TViewTab,
  VIEWS,
} from '@platform/constants/view-tabs';
import { useMediaQuery } from '@platform/utils/use-media-query/use-media-query';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useId, useState } from 'react';
import { fromKeys } from 'remeda';

type TViewTabsOptions = { isTabbed?: boolean };

export type TViewTabs<TPanel extends TView> = {
  view: TPanel;
  hasTabPanels: boolean;
  tabsProps: {
    value: TPanel;
    onChange: (view: TPanel) => void;
    tabs: readonly TViewTab<TPanel>[];
    isTabbed: TViewTabsOptions['isTabbed'];
  };
  panelProps: (panel: TPanel) => {
    id: string;
    role: TMaybeUndefined<string>;
    'aria-labelledby': TMaybeUndefined<string>;
  };
};

export function useViewTabs(
  options?: TViewTabsOptions,
): TViewTabs<TEditPreviewView>;
export function useViewTabs<TPanel extends TView>(
  options: TViewTabsOptions & { views: TViewPair<TPanel> },
): TViewTabs<TPanel>;
export function useViewTabs({
  isTabbed,
  views = EDIT_PREVIEW_VIEWS,
}: TViewTabsOptions & { views?: TViewPair } = {}):
  TViewTabs<TEditPreviewView> | TViewTabs<TView> {
  const idBase = useId();
  const ids = fromKeys(VIEWS, (view) => ({
    tab: `${idBase}-${view}-tab`,
    panel: `${idBase}-${view}-panel`,
  }));
  const [view, setView] = useState<TView>(views[0]);
  const isBelowLg = !useMediaQuery(MEDIA_QUERY.LG_UP);
  const hasTabPanels = isTabbed ?? isBelowLg;

  return {
    view,
    hasTabPanels,
    tabsProps: {
      value: view,
      onChange: setView,
      tabs: views.map((tabView) => ({ view: tabView, ...ids[tabView] })),
      isTabbed,
    },
    panelProps: (panel: TView) => ({
      id: ids[panel].panel,
      role: hasTabPanels ? 'tabpanel' : undefined,
      'aria-labelledby': hasTabPanels ? ids[panel].tab : undefined,
    }),
  };
}
