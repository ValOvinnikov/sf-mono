'use client';

import { Tabs } from '@base-ui/react/tabs';
import type {
  TView,
  TViewPair,
  TViewTabsVariant,
} from '@platform/constants/view-tabs';
import { isUndefined } from '@shinefold/utils/primitives';
import { useTranslations } from 'next-intl';

import { viewTabsVariants } from './view-tabs-variants';

export type TViewTabsProps<TPanel extends TView> = {
  value: TPanel;
  onChange: (view: TPanel) => void;
  ids: Record<TView, { tab: string; panel: string }>;
  views: TViewPair<TPanel>;
  isTabbed?: boolean;
  variant?: TViewTabsVariant;
  isSticky?: boolean;
  ariaLabel?: string;
};

// The panels are the page's two columns, rendered by the caller rather than
// `Tabs.Panel`, whose `hidden` attribute would also hide them on desktop.
export const ViewTabs = <TPanel extends TView>({
  value,
  onChange,
  ids,
  views,
  isTabbed,
  variant,
  isSticky = false,
  ariaLabel,
}: TViewTabsProps<TPanel>) => {
  const t = useTranslations('viewTabs');
  const { root, list, tab } = viewTabsVariants({
    variant,
    isSticky,
    isLgHidden: isUndefined(isTabbed),
  });

  if (isTabbed === false) return null;

  return (
    <Tabs.Root
      value={value}
      onValueChange={(next: TPanel) => onChange(next)}
      className={root()}
    >
      <Tabs.List aria-label={ariaLabel ?? t('ariaLabel')} className={list()}>
        {views.map((view: TView) => (
          <Tabs.Tab
            key={view}
            value={view}
            id={ids[view].tab}
            aria-controls={ids[view].panel}
            className={tab()}
          >
            {t(`${view}Tab`)}
          </Tabs.Tab>
        ))}
      </Tabs.List>
    </Tabs.Root>
  );
};
