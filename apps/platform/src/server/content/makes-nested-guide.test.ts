import {
  mockLandingPageDocument,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageListRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import {
  LANDING_PARENT_FIELD,
  SECTION_NAVIGATION_FIELD,
} from '@shinefold/config/content-model/fields';
import { queries } from '@shinefold/db';

import { makesNestedGuide } from './makes-nested-guide';

vi.mock('server-only', () => ({}));
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { listPageRows: vi.fn() } },
}));

const MOCK_GUIDE = mockPageListRow({ hasSectionNavigation: true });
const MOCK_CHAPTER = mockPageListRow({ parentId: MOCK_GUIDE.id });
const MOCK_OUTSIDE = mockPageListRow();

const mockPage = (parentId: string, isGuide: boolean) =>
  mockLandingPageDocument({
    [LANDING_PARENT_FIELD]: mockReference(parentId),
    [SECTION_NAVIGATION_FIELD]: isGuide,
  });

describe(makesNestedGuide.name, () => {
  beforeEach(() => {
    vi.mocked(queries.contentDocuments.listPageRows).mockResolvedValue([
      MOCK_GUIDE,
      MOCK_CHAPTER,
      MOCK_OUTSIDE,
    ]);
  });

  it.each([
    [
      'turning it on under a chapter',
      mockPage(MOCK_CHAPTER.id, false),
      MOCK_CHAPTER.id,
    ],
    [
      'moving a guide under a guide',
      mockPage(MOCK_OUTSIDE.id, true),
      MOCK_GUIDE.id,
    ],
  ])('refuses %s', async (_, stored, parentId) => {
    await expect(
      makesNestedGuide(MOCK_TENANT_ID, stored, mockPage(parentId, true)),
    ).resolves.toBe(true);
  });

  it.each([
    ['outside any guide', mockPage(MOCK_OUTSIDE.id, false), MOCK_OUTSIDE.id],
    ['already on in place', mockPage(MOCK_CHAPTER.id, true), MOCK_CHAPTER.id],
  ])('allows turning it on %s', async (_, stored, parentId) => {
    await expect(
      makesNestedGuide(MOCK_TENANT_ID, stored, mockPage(parentId, true)),
    ).resolves.toBe(false);
  });
});
