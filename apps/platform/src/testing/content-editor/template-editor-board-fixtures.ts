import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { mockContentEditorDocument } from '@platform/testing/content-editor/editor-view-fixtures';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_HERO_MODULE_TYPE,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import { MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE } from '@platform/testing/content-editor/template-board-fixtures';
import { mockTemplatePage } from '@platform/testing/content-editor/template-editor-fixtures';

export const MOCK_TEMPLATE_EDITOR_BOARD_HERO = mockReferenceCandidate({
  type: MOCK_HERO_MODULE_TYPE,
  title: 'Case study hero',
});

export const MOCK_TEMPLATE_EDITOR_BOARD_PAGES = [
  'Northwind Bank',
  'Harbour Logistics',
  'Fjord Energy',
  'Lumen Health',
  'Atlas Freight',
].map((title) => mockTemplatePage({ title }));

export const MOCK_TEMPLATE_EDITOR_BOARD_DOCUMENT = mockContentEditorDocument({
  document: {
    _id: MOCK_CONTENT_DOCUMENT_ID,
    _type: PAGE_TEMPLATE_TYPE,
    title: MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE,
    hero: mockReference(MOCK_TEMPLATE_EDITOR_BOARD_HERO.id),
    modules: [],
  },
  status: CONTENT_DOCUMENT_STATUS.CHANGED,
});
