import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { MORE_COUNTED_CONTENT_SECTIONS } from '@platform/constants/content-nav';
import type { TMoreSectionCounts } from '@platform/server/content-editor/load-more-section-counts';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { mapToObj } from 'remeda';

const moreFaker = createMockFaker(8867);

export const MOCK_MORE_SECTION_COUNTS: TMoreSectionCounts = {
  ...mapToObj(MORE_COUNTED_CONTENT_SECTIONS, (section) => [
    section,
    moreFaker.number.int({ min: 2, max: 40 }),
  ]),
  [CONTENT_SECTION.TRASH]: 0,
};
