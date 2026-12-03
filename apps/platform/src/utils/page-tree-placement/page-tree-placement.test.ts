import { mockPageTreeRow } from '@platform/testing/content-editor/page-tree-fixtures';
import {
  canAddSubPage,
  canPlaceUnder,
  siblingRows,
} from '@platform/utils/page-tree-placement/page-tree-placement';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

const MOCK_GRANDCHILD = mockPageTreeRow();
const MOCK_CHILD = mockPageTreeRow({ children: [MOCK_GRANDCHILD] });
const MOCK_ROOT = mockPageTreeRow({ children: [MOCK_CHILD] });
const MOCK_LEAF = mockPageTreeRow();
const MOCK_FOREIGN = mockPageTreeRow({ language: LOCALE_ISO_CODES.DE });
const MOCK_FOREST = [MOCK_ROOT, MOCK_LEAF, MOCK_FOREIGN];

describe('canPlaceUnder', () => {
  it('allows moving to the top level', () => {
    expect(canPlaceUnder(MOCK_FOREST, MOCK_CHILD.id, null)).toBe(true);
  });

  it('allows a leaf under a page with room below it', () => {
    expect(canPlaceUnder(MOCK_FOREST, MOCK_LEAF.id, MOCK_CHILD.id)).toBe(true);
  });

  it('refuses a page under itself or its own descendant', () => {
    expect(canPlaceUnder(MOCK_FOREST, MOCK_ROOT.id, MOCK_ROOT.id)).toBe(false);
    expect(canPlaceUnder(MOCK_FOREST, MOCK_ROOT.id, MOCK_CHILD.id)).toBe(false);
  });

  it('refuses a placement past the depth limit', () => {
    expect(canPlaceUnder(MOCK_FOREST, MOCK_LEAF.id, MOCK_GRANDCHILD.id)).toBe(
      false,
    );
    expect(canPlaceUnder(MOCK_FOREST, MOCK_ROOT.id, MOCK_LEAF.id)).toBe(false);
  });

  it('refuses a parent in another language', () => {
    expect(canPlaceUnder(MOCK_FOREST, MOCK_LEAF.id, MOCK_FOREIGN.id)).toBe(
      false,
    );
  });
});

describe('canAddSubPage', () => {
  it('allows a sub-page only above the deepest level', () => {
    expect(canAddSubPage(MOCK_FOREST, MOCK_CHILD.id)).toBe(true);
    expect(canAddSubPage(MOCK_FOREST, MOCK_GRANDCHILD.id)).toBe(false);
  });
});

describe('siblingRows', () => {
  it('returns the top level without a parent and the children with one', () => {
    expect(siblingRows(MOCK_FOREST, null)).toBe(MOCK_FOREST);
    expect(siblingRows(MOCK_FOREST, MOCK_ROOT.id)).toEqual([MOCK_CHILD]);
  });
});
