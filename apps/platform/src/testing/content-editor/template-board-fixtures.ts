import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { mockPageTemplateOption } from '@platform/testing/content-editor/page-template-fixtures';
import { mockTemplateListRow } from '@platform/testing/content-editor/template-list-fixtures';
import type { TTemplateListRow } from '@platform/utils/template-list-page/template-list-page';

type TBoardRow = Pick<TTemplateListRow, 'type' | 'useCount'> &
  Partial<Pick<TTemplateListRow, 'status'>> & { title: string };

export const MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE = 'Case study';
export const MOCK_TEMPLATE_BOARD_NEW_TITLE = 'Event';

const MOCK_TEMPLATE_BOARD_SOURCE: TBoardRow[] = [
  { title: 'Blog index', type: 'template_postIndex', useCount: 1 },
  { title: 'Blog post', type: 'template_post', useCount: 24 },
  {
    title: MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE,
    type: PAGE_TEMPLATE_TYPE,
    useCount: 5,
    status: CONTENT_DOCUMENT_STATUS.CHANGED,
  },
  {
    title: MOCK_TEMPLATE_BOARD_NEW_TITLE,
    type: PAGE_TEMPLATE_TYPE,
    useCount: 0,
    status: CONTENT_DOCUMENT_STATUS.DRAFT,
  },
  { title: 'Front page', type: 'template_home', useCount: 1 },
  { title: 'Landing page', type: PAGE_TEMPLATE_TYPE, useCount: 3 },
  { title: 'Legal', type: 'template_legalIndex', useCount: 3 },
  { title: 'Privacy', type: 'template_privacyIndex', useCount: 2 },
  { title: 'Tag', type: 'template_tag', useCount: 18 },
  { title: 'Topic', type: 'template_topic', useCount: 6 },
];

export const MOCK_TEMPLATE_BOARD_ROWS = MOCK_TEMPLATE_BOARD_SOURCE.map(
  ({ status = CONTENT_DOCUMENT_STATUS.PUBLISHED, ...row }) =>
    mockTemplateListRow({
      ...row,
      status,
      isOnlyOfKind: row.type !== PAGE_TEMPLATE_TYPE,
    }),
);

export const MOCK_PAGE_TEMPLATE_BOARD_OPTIONS =
  MOCK_TEMPLATE_BOARD_SOURCE.filter(
    ({ type }) => type === PAGE_TEMPLATE_TYPE,
  ).map(({ title, useCount }) => mockPageTemplateOption({ title, useCount }));

export const TEMPLATES_BOARD_OUT_OF_DATE = [
  'toolbar inside the table card',
  'cell borders',
  'column widths',
  'search clear-button padding',
  'row menu button padding',
  'row menu width and alignment',
];

export const TEMPLATE_FLOWS_BOARD_OUT_OF_DATE = [
  'dialog width in a three-column sheet',
  'dialog header height',
  'in-use dialog page list',
];
