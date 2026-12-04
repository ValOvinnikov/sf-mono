import {
  MOCK_TITLE_CAPITAL_SECOND,
  MOCK_TITLE_LOWERCASE_FIRST,
  MOCK_TITLE_THIRD,
  mockPageTreeRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import {
  movePageUnder,
  reorderPageSiblings,
} from '@platform/utils/page-tree-edit/page-tree-edit';

const MOCK_FIRST_CHILD = mockPageTreeRow({ title: MOCK_TITLE_CAPITAL_SECOND });
const MOCK_SECOND_CHILD = mockPageTreeRow();
const MOCK_PARENT = mockPageTreeRow({
  title: MOCK_TITLE_LOWERCASE_FIRST,
  children: [MOCK_FIRST_CHILD, MOCK_SECOND_CHILD],
});
const MOCK_SIBLING = mockPageTreeRow({ title: MOCK_TITLE_THIRD });
const MOCK_FOREST = [MOCK_PARENT, MOCK_SIBLING];

const ids = (rows: readonly { id: string }[]) => rows.map(({ id }) => id);

describe('reorderPageSiblings', () => {
  it('reorders the top level', () => {
    expect(
      ids(
        reorderPageSiblings(MOCK_FOREST, null, [
          MOCK_SIBLING.id,
          MOCK_PARENT.id,
        ]),
      ),
    ).toEqual([MOCK_SIBLING.id, MOCK_PARENT.id]);
  });

  it('reorders a nested group', () => {
    const [parent] = reorderPageSiblings(MOCK_FOREST, MOCK_PARENT.id, [
      MOCK_SECOND_CHILD.id,
      MOCK_FIRST_CHILD.id,
    ]);

    expect(ids(parent?.children ?? [])).toEqual([
      MOCK_SECOND_CHILD.id,
      MOCK_FIRST_CHILD.id,
    ]);
  });
});

describe('movePageUnder', () => {
  it('appends the page to its new parent', () => {
    const [parent] = movePageUnder(
      MOCK_FOREST,
      MOCK_SIBLING.id,
      MOCK_PARENT.id,
    );

    expect(parent?.children.at(-1)).toEqual({
      ...MOCK_SIBLING,
      parentId: MOCK_PARENT.id,
    });
  });

  it('moves a sub-page to its place by title on the top level', () => {
    const forest = movePageUnder(MOCK_FOREST, MOCK_FIRST_CHILD.id, null);

    expect(ids(forest)).toEqual([
      MOCK_PARENT.id,
      MOCK_FIRST_CHILD.id,
      MOCK_SIBLING.id,
    ]);
    expect(ids(forest[0]?.children ?? [])).toEqual([MOCK_SECOND_CHILD.id]);
  });
});
