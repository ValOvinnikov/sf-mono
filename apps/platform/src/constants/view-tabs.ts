import type { TValueOf } from '@shinefold/config/utils';

export const VIEW_TABS_VARIANT = {
  SEGMENTED: 'SEGMENTED',
  UNDERLINE: 'UNDERLINE',
} as const;

export type TViewTabsVariant = TValueOf<typeof VIEW_TABS_VARIANT>;

export const VIEWS = [
  'edit',
  'preview',
  'post',
  'details',
  'module',
  'library',
] as const;

export type TView = (typeof VIEWS)[number];

export type TViewPair<TPanel extends TView = TView> = readonly [TPanel, TPanel];

export type TViewTab<TPanel extends TView = TView> = {
  view: TPanel;
  tab: string;
  panel: string;
  label?: string;
};

export const EDIT_PREVIEW_VIEWS = ['edit', 'preview'] as const;

export type TEditPreviewView = (typeof EDIT_PREVIEW_VIEWS)[number];

export const POST_DETAILS_VIEWS = ['post', 'details'] as const;

export const MODULE_PICKER_VIEWS = ['module', 'library'] as const;
export const VIEW_SPLIT_LAYOUT = {
  EVEN: 'EVEN',
  WIDE: 'WIDE',
  PREVIEW_HIDDEN: 'PREVIEW_HIDDEN',
} as const;

export type TViewSplitLayout = TValueOf<typeof VIEW_SPLIT_LAYOUT>;

export const VIEW_SPLIT_EDIT_PANE_TEST_ID = 'view-split-edit-pane';
