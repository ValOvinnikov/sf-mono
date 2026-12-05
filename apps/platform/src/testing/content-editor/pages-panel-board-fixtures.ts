import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';

import {
  MOCK_ADDED_PAGE_TITLE,
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_SECOND_ADDED_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageId,
  mockPageTreeRow,
} from './page-tree-fixtures';

const MOCK_BOARD_GUIDE_ID = mockPageId();
const MOCK_BOARD_CHAPTER_ID = mockPageId();

export const MOCK_BOARD_OPEN_PAGE = mockPageTreeRow({
  title: MOCK_ADDED_PAGE_TITLE,
  parentId: MOCK_BOARD_CHAPTER_ID,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
});
const MOCK_BOARD_NEXT_PAGE = mockPageTreeRow({
  title: MOCK_SECOND_ADDED_PAGE_TITLE,
  parentId: MOCK_BOARD_CHAPTER_ID,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
});

const mockBoardChapter = (
  id: string,
  pages: (parentId: string) => TPageTreeRow[],
) =>
  mockPageTreeRow({
    id,
    title: MOCK_SUB_PAGE_TITLE,
    parentId: MOCK_BOARD_GUIDE_ID,
    children: pages(id),
  });

const mockBoardPages = (parentId: string) => [
  mockPageTreeRow({ parentId }),
  mockPageTreeRow({ parentId }),
  mockPageTreeRow({ parentId }),
];

export const MOCK_PAGES_PANEL_BOARD_GUIDE = mockPageTreeRow({
  id: MOCK_BOARD_GUIDE_ID,
  title: MOCK_GUIDE_PAGE_TITLE,
  isGuide: true,
  children: [
    mockBoardChapter(mockPageId(), mockBoardPages),
    mockBoardChapter(MOCK_BOARD_CHAPTER_ID, (parentId) => [
      MOCK_BOARD_OPEN_PAGE,
      MOCK_BOARD_NEXT_PAGE,
      mockPageTreeRow({ parentId }),
    ]),
    mockBoardChapter(mockPageId(), mockBoardPages),
    mockBoardChapter(mockPageId(), () => []),
  ],
});
