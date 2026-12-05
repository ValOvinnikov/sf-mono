import { mockPageTreeRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { filterPageTree } from '@platform/utils/filter-page-tree/filter-page-tree';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';

const MOCK_MATCH = mockPageTreeRow();
const MOCK_OTHER = mockPageTreeRow();
const MOCK_HOLDING_CHAPTER = mockPageTreeRow({
  children: [MOCK_MATCH, MOCK_OTHER],
});
const MOCK_EMPTY_CHAPTER = mockPageTreeRow({ children: [mockPageTreeRow()] });
const MOCK_TOP = mockPageTreeRow({
  children: [MOCK_HOLDING_CHAPTER, MOCK_EMPTY_CHAPTER],
});

const idsOf = ({ children }: TPageTreeRow) =>
  children.map(({ id, children: pages }) => [id, pages.map((page) => page.id)]);

describe(filterPageTree, () => {
  it('keeps a matching page under its chapter and drops the rest', () => {
    expect(
      idsOf(filterPageTree(MOCK_TOP, ({ id }) => id === MOCK_MATCH.id)),
    ).toStrictEqual([[MOCK_HOLDING_CHAPTER.id, [MOCK_MATCH.id]]]);
  });

  it('keeps a matching chapter even when none of its pages match', () => {
    expect(
      idsOf(filterPageTree(MOCK_TOP, ({ id }) => id === MOCK_EMPTY_CHAPTER.id)),
    ).toStrictEqual([[MOCK_EMPTY_CHAPTER.id, []]]);
  });

  it('keeps the top page when nothing matches', () => {
    expect(filterPageTree(MOCK_TOP, () => false)).toMatchObject({
      id: MOCK_TOP.id,
      children: [],
    });
  });
});
