export const LANDING_PARENT_FIELD = 'parent';
export const ORDER_RANK_FIELD = 'orderRank';
export const SECTION_NAVIGATION_FIELD = 'sectionNavigation';
export const SECTION_NAVIGATION_TITLE_FIELD = 'sectionNavigationTitle';
export const SHOW_PREVIOUS_NEXT_LINKS_FIELD = 'showPreviousNextLinks';
export const SHOW_SUB_PAGES_IN_NAVIGATION_FIELD = 'showSubPagesInNavigation';
export const SHOW_SECTION_NAVIGATION_FIELD = 'showSectionNavigation';

export type TLandingSectionSetting = { field: string; initialValue: boolean };

export const LANDING_SECTION_SETTINGS: readonly TLandingSectionSetting[] = [
  { field: SECTION_NAVIGATION_FIELD, initialValue: false },
  { field: SHOW_PREVIOUS_NEXT_LINKS_FIELD, initialValue: true },
  { field: SHOW_SUB_PAGES_IN_NAVIGATION_FIELD, initialValue: false },
  { field: SHOW_SECTION_NAVIGATION_FIELD, initialValue: true },
];
