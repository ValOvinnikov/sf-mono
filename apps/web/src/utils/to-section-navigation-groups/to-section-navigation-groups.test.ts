import { routes, SITE_MESSAGES } from '@shinefold/config';
import {
  mockGroupedLandingSectionNavigation,
  mockLandingSectionNavigation,
  MOCK_SECTION_FAQ_PATH,
  MOCK_SECTION_PRICING_PATH,
  MOCK_SECTION_PRICING_TITLE,
} from '@web/testing/pages/landing-page/fixtures';

import { toSectionNavigationGroups } from './to-section-navigation-groups';

const OTHER_SECTIONS = SITE_MESSAGES.sectionNavigation.otherSections;

const toGroups = (currentPath: string) => {
  const { root, pages } = mockGroupedLandingSectionNavigation({ currentPath });

  return toSectionNavigationGroups({
    root,
    pages,
    otherSectionsLabel: OTHER_SECTIONS,
  }).groups;
};

describe(toSectionNavigationGroups, () => {
  it('returns the plain layout with the root first when no child has sub-pages', () => {
    const { root, pages } = mockLandingSectionNavigation();

    const { isGrouped, groups } = toSectionNavigationGroups({
      root,
      pages,
      otherSectionsLabel: OTHER_SECTIONS,
    });

    expect(isGrouped).toBe(false);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.label).toBeUndefined();
    expect(groups[0]?.items.map(({ level }) => level)).toEqual([1, 2, 2]);
  });

  it('returns one unlabelled group when the current child has no sub-pages', () => {
    const groups = toGroups(MOCK_SECTION_FAQ_PATH);

    expect(groups.map(({ label }) => label)).toEqual([undefined]);
  });

  it('links the current group and follows it with the other sections', () => {
    const groups = toGroups(MOCK_SECTION_PRICING_PATH);

    expect(groups.map(({ label, href }) => [label, href])).toEqual([
      [
        MOCK_SECTION_PRICING_TITLE,
        routes.landingPage(MOCK_SECTION_PRICING_PATH),
      ],
      [OTHER_SECTIONS, undefined],
    ]);
  });

  it('leaves out the other sections when the current group is the only child', () => {
    const { root, pages } = mockGroupedLandingSectionNavigation({
      currentPath: MOCK_SECTION_PRICING_PATH,
    });

    const { groups } = toSectionNavigationGroups({
      root,
      pages: pages.filter(({ isCurrent }) => isCurrent),
      otherSectionsLabel: OTHER_SECTIONS,
    });

    expect(groups).toHaveLength(1);
  });
});
