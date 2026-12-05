import { CONTENT_SECTION } from '@platform/constants/content-editor';

import { backListSection } from './content-editor-section';

describe(backListSection, () => {
  it.each([
    {
      name: 'goes back to its own list for a section with documents',
      section: CONTENT_SECTION.PAGES,
      back: CONTENT_SECTION.PAGES,
    },
    {
      name: 'goes back to More for Site details',
      section: CONTENT_SECTION.SITE_DETAILS,
      back: CONTENT_SECTION.MORE,
    },
    {
      name: 'has no back link for Navigation, which is its own section',
      section: CONTENT_SECTION.NAVIGATION,
      back: undefined,
    },
  ])('$name', ({ section, back }) => {
    expect(backListSection(section)).toBe(back);
  });
});
