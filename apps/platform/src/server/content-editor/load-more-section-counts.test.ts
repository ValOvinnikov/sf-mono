import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { MORE_COUNTED_CONTENT_SECTIONS } from '@platform/constants/content-nav';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { loadContentTrashCount } from '@platform/server/content-editor/load-content-trash';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { queries } from '@shinefold/db';

import {
  loadMoreSectionCounts,
  type TMoreSectionCounts,
} from './load-more-section-counts';

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { countContentDocumentsByType: vi.fn() } },
}));
vi.mock('@platform/server/content-editor/load-content-trash');

const { countContentDocumentsByType } = vi.mocked(queries.contentDocuments);
const [TOPIC_TYPE] = CONTENT_SECTION_EDITORS[CONTENT_SECTION.TOPICS].types;
const [FAQ_TYPE, TESTIMONIAL_TYPE] =
  CONTENT_SECTION_EDITORS[CONTENT_SECTION.REUSABLE_BLOCKS].types;
const MOCK_TOPIC_COUNT = 6;
const MOCK_FAQ_COUNT = 3;
const MOCK_TESTIMONIAL_COUNT = 4;
const MOCK_TRASH_COUNT = 2;

describe(loadMoreSectionCounts, () => {
  let counts: TMoreSectionCounts;

  beforeEach(async () => {
    countContentDocumentsByType.mockResolvedValue({
      [TOPIC_TYPE]: MOCK_TOPIC_COUNT,
      [FAQ_TYPE]: MOCK_FAQ_COUNT,
      [TESTIMONIAL_TYPE]: MOCK_TESTIMONIAL_COUNT,
    });
    vi.mocked(loadContentTrashCount).mockResolvedValue(MOCK_TRASH_COUNT);
    counts = await loadMoreSectionCounts(MOCK_TENANT_ID);
  });

  it('counts every counted section’s types in one query', () => {
    expect(countContentDocumentsByType).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MORE_COUNTED_CONTENT_SECTIONS.flatMap(
        (section) => CONTENT_SECTION_EDITORS[section].types,
      ),
    );
  });

  it('adds up the counts of a section’s types', () => {
    expect(counts).toMatchObject({
      [CONTENT_SECTION.TOPICS]: MOCK_TOPIC_COUNT,
      [CONTENT_SECTION.REUSABLE_BLOCKS]:
        MOCK_FAQ_COUNT + MOCK_TESTIMONIAL_COUNT,
    });
  });

  it('counts 0 for a section with no documents', () => {
    expect(counts[CONTENT_SECTION.TAGS]).toBe(0);
  });

  it('counts the trash as its list does', () => {
    expect(loadContentTrashCount).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
    );
    expect(counts[CONTENT_SECTION.TRASH]).toBe(MOCK_TRASH_COUNT);
  });

  it('counts nothing for site details', () => {
    expect(counts).not.toHaveProperty(CONTENT_SECTION.SITE_DETAILS);
  });
});
