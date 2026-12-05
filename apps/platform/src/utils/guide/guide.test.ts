import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { GUIDE_SEGMENT } from '@platform/constants/guide';
import {
  MOCK_PAGE_TREE_PATH,
  mockPageTreeRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import {
  asGuideRow,
  changedGuidePages,
  findGuideOf,
  guidePages,
  guideStatus,
} from '@platform/utils/guide/guide';

const MOCK_PAGE = mockPageTreeRow();
const MOCK_CHAPTER = mockPageTreeRow({ children: [MOCK_PAGE] });
const MOCK_EMPTY_CHAPTER = mockPageTreeRow();
const MOCK_GUIDE = mockPageTreeRow({
  isGuide: true,
  children: [MOCK_CHAPTER, MOCK_EMPTY_CHAPTER],
});
const MOCK_PARENT = mockPageTreeRow({ children: [MOCK_GUIDE] });
const MOCK_OUTSIDE = mockPageTreeRow();

const withPageStatus = (
  topStatus: TContentDocumentStatus,
  pageStatus: TContentDocumentStatus,
) =>
  mockPageTreeRow({
    isGuide: true,
    status: topStatus,
    children: [
      mockPageTreeRow({ children: [mockPageTreeRow({ status: pageStatus })] }),
    ],
  });

describe('guide', () => {
  it('lists each chapter followed by its pages', () => {
    expect(guidePages(MOCK_GUIDE).map(({ id }) => id)).toEqual([
      MOCK_CHAPTER.id,
      MOCK_PAGE.id,
      MOCK_EMPTY_CHAPTER.id,
    ]);
  });

  it.each([
    [
      CONTENT_DOCUMENT_STATUS.PUBLISHED,
      CONTENT_DOCUMENT_STATUS.DRAFT,
      CONTENT_DOCUMENT_STATUS.CHANGED,
    ],
    [
      CONTENT_DOCUMENT_STATUS.PUBLISHED,
      CONTENT_DOCUMENT_STATUS.CHANGED,
      CONTENT_DOCUMENT_STATUS.CHANGED,
    ],
    [
      CONTENT_DOCUMENT_STATUS.PUBLISHED,
      CONTENT_DOCUMENT_STATUS.PUBLISHED,
      CONTENT_DOCUMENT_STATUS.PUBLISHED,
    ],
    [
      CONTENT_DOCUMENT_STATUS.DRAFT,
      CONTENT_DOCUMENT_STATUS.CHANGED,
      CONTENT_DOCUMENT_STATUS.DRAFT,
    ],
  ])(
    'reads a %s guide with a %s page as %s',
    (topStatus, pageStatus, expected) => {
      expect(guideStatus(withPageStatus(topStatus, pageStatus))).toBe(expected);
    },
  );

  it.each([
    ['its top page', MOCK_GUIDE.id],
    ['a chapter', MOCK_CHAPTER.id],
    ['a page in a chapter', MOCK_PAGE.id],
  ])('finds the guide of %s', (_, pageId) => {
    expect(findGuideOf([MOCK_PARENT, MOCK_OUTSIDE], pageId)?.id).toBe(
      MOCK_GUIDE.id,
    );
  });

  it.each([
    ['a page outside any guide', MOCK_OUTSIDE.id],
    ['the parent of a guide', MOCK_PARENT.id],
  ])('finds no guide for %s', (_, pageId) => {
    expect(findGuideOf([MOCK_PARENT, MOCK_OUTSIDE], pageId)).toBeUndefined();
  });

  it('lists the top page and every page with unpublished changes, in sidebar order', () => {
    const draftPage = mockPageTreeRow({
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    });
    const changedChapter = mockPageTreeRow({
      status: CONTENT_DOCUMENT_STATUS.CHANGED,
      children: [MOCK_PAGE, draftPage],
    });
    const guide = mockPageTreeRow({
      isGuide: true,
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
      children: [changedChapter, MOCK_EMPTY_CHAPTER],
    });

    expect(changedGuidePages(guide).map(({ id }) => id)).toEqual([
      guide.id,
      changedChapter.id,
      draftPage.id,
    ]);
  });

  it('finds the outermost guide, as the site does', () => {
    const inner = mockPageTreeRow({ isGuide: true, children: [MOCK_PAGE] });
    const outer = mockPageTreeRow({ isGuide: true, children: [inner] });

    expect(findGuideOf([outer], MOCK_PAGE.id)?.id).toBe(outer.id);
  });

  it('shows a guide in Pages as one row that opens the guide', () => {
    expect(asGuideRow(MOCK_GUIDE, MOCK_PAGE_TREE_PATH)).toMatchObject({
      href: `${MOCK_PAGE_TREE_PATH}/${GUIDE_SEGMENT}/${MOCK_GUIDE.id}`,
      children: [],
    });
  });
});
