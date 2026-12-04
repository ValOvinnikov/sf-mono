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
const MOCK_GUIDE_CHAPTER = mockPageTreeRow();
const MOCK_GUIDE = mockPageTreeRow({
  isGuide: true,
  children: [MOCK_GUIDE_CHAPTER],
});
const MOCK_OTHER_GUIDE = mockPageTreeRow({ isGuide: true });
const MOCK_HOLDER = mockPageTreeRow({ children: [MOCK_OTHER_GUIDE] });
const MOCK_GUIDE_FOREST = [MOCK_GUIDE, MOCK_HOLDER, MOCK_LEAF];
const PLACING_TITLE = 'placing %s gives %s';

describe('canPlaceUnder', () => {
  it.each([
    ['a sub-page to the top level', MOCK_CHILD.id, null, true],
    [
      'a leaf under a page with room below it',
      MOCK_LEAF.id,
      MOCK_CHILD.id,
      true,
    ],
    ['a page under itself', MOCK_ROOT.id, MOCK_ROOT.id, false],
    ['a page under its own descendant', MOCK_ROOT.id, MOCK_CHILD.id, false],
    ['a leaf below the deepest level', MOCK_LEAF.id, MOCK_GRANDCHILD.id, false],
    ['a deep branch under another page', MOCK_ROOT.id, MOCK_LEAF.id, false],
    [
      'a leaf under a page in another language',
      MOCK_LEAF.id,
      MOCK_FOREIGN.id,
      false,
    ],
  ])(PLACING_TITLE, (_, id, parentId, isAllowed) => {
    expect(canPlaceUnder(MOCK_FOREST, id, parentId)).toBe(isAllowed);
  });
});

describe('canPlaceUnder with guides', () => {
  it.each([
    ['a page into a guide', MOCK_LEAF.id, MOCK_GUIDE_CHAPTER.id, true],
    ['a guide under a guide', MOCK_OTHER_GUIDE.id, MOCK_GUIDE.id, false],
    [
      'a guide under a guide’s page',
      MOCK_OTHER_GUIDE.id,
      MOCK_GUIDE_CHAPTER.id,
      false,
    ],
    [
      'a page holding a guide into a guide',
      MOCK_HOLDER.id,
      MOCK_GUIDE.id,
      false,
    ],
  ])(PLACING_TITLE, (_, id, parentId, isAllowed) => {
    expect(canPlaceUnder(MOCK_GUIDE_FOREST, id, parentId)).toBe(isAllowed);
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
