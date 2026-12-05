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
  findPagesPanelTop,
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

const PARENT_OF_A_GUIDE = 'the parent of a guide';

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
    [PARENT_OF_A_GUIDE, MOCK_PARENT.id],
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

  it.each([
    ['a page in a guide', MOCK_PAGE.id, MOCK_GUIDE.id],
    ['the top of a guide', MOCK_GUIDE.id, MOCK_GUIDE.id],
    [PARENT_OF_A_GUIDE, MOCK_PARENT.id, MOCK_PARENT.id],
  ])('shows the pages panel of %s from its top', (_, pageId, topId) => {
    expect(findPagesPanelTop([MOCK_PARENT, MOCK_OUTSIDE], pageId)?.id).toBe(
      topId,
    );
  });

  it('shows the pages panel of a page under a page that is not a guide from its top', () => {
    const child = mockPageTreeRow();
    const top = mockPageTreeRow({
      children: [mockPageTreeRow({ children: [child] })],
    });

    expect(findPagesPanelTop([top], child.id)?.id).toBe(top.id);
  });

  it('shows no pages panel for a page with nothing above or under it', () => {
    expect(
      findPagesPanelTop([MOCK_PARENT, MOCK_OUTSIDE], MOCK_OUTSIDE.id),
    ).toBeUndefined();
  });

  it('lists a page by the status its open editor reports', () => {
    const guide = mockPageTreeRow({
      children: [mockPageTreeRow({ children: [MOCK_PAGE] })],
    });

    expect(
      changedGuidePages(guide, {
        [MOCK_PAGE.id]: CONTENT_DOCUMENT_STATUS.CHANGED,
      }).map(({ id }) => id),
    ).toStrictEqual([MOCK_PAGE.id]);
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
