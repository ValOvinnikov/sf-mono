import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  PARITY_GEOMETRY_PROPERTIES,
  PARITY_INLINE_PADDING_PROPERTIES,
  PARITY_POSITION_PROPERTIES,
  PARITY_WIDTH_PROPERTIES,
} from '@platform/constants/parity';
import {
  PARITY_BOARD,
  PARITY_BOARD_PATH,
} from '@platform/constants/parity-board';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { TEMPLATES_BOARD_PARITY_NAME as NAME } from '@platform/constants/template-parity';
import { rowMenuName } from '@platform/testing/content-editor/row-menu-name';
import {
  MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE,
  MOCK_TEMPLATE_BOARD_ROWS,
  TEMPLATES_BOARD_OUT_OF_DATE,
} from '@platform/testing/content-editor/template-board-fixtures';
import { mockTemplateListViewProps } from '@platform/testing/content-editor/template-list-view-props';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { page } from 'vitest/browser';

import { ContentListView } from './content-list-view';

const t = makeEnTranslator('templateList');
const tList = makeEnTranslator('contentList');
const tSection = makeEnTranslator(
  `contentEditor.sections.${CONTENT_SECTION.TEMPLATES}`,
);
const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.TEMPLATES];
const [FIRST_ROW] = MOCK_TEMPLATE_BOARD_ROWS;
const FIRST_TITLE = FIRST_ROW?.title ?? '';
const BELOW_TOOLBAR_PROPERTIES = ['top'] as const;
const ROW_BORDER_PROPERTIES = ['border-bottom-color'] as const;
const CELL_PROPERTIES = [
  ...PARITY_WIDTH_PROPERTIES,
  ...BELOW_TOOLBAR_PROPERTIES,
  ...ROW_BORDER_PROPERTIES,
] as const;
const ROW_MENU_BUTTON_PROPERTIES = [
  ...BELOW_TOOLBAR_PROPERTIES,
  ...PARITY_INLINE_PADDING_PROPERTIES,
] as const;
const LINK_PROPERTIES = [
  ...PARITY_WIDTH_PROPERTIES,
  ...BELOW_TOOLBAR_PROPERTIES,
  'height',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
] as const;

const renderTemplates = () =>
  renderScreen(
    <ContentListView
      {...mockTemplateListViewProps(MOCK_TEMPLATE_BOARD_ROWS)}
    />,
    PREVIEW_DEVICE.DESKTOP,
  );

const firstRow = () =>
  page.getByRole('row').filter({ hasText: FIRST_TITLE }).first();

const listElements = () => [
  {
    name: NAME.PAGE_TITLE,
    locator: page.getByRole('heading', { level: 1, name: tSection('name') }),
  },
  {
    name: NAME.NEW_TEMPLATE_BUTTON,
    locator: page.getByRole('button', { name: tSection('newAction') }),
    skipped: PARITY_WIDTH_PROPERTIES,
  },
  {
    name: NAME.KIND_FILTER,
    locator: page.getByRole('combobox', { name: t('columnUsedFor') }),
    skipped: PARITY_POSITION_PROPERTIES,
  },
  {
    name: NAME.SEARCH,
    locator: page.getByRole('searchbox', { name: tList('searchLabel') }),
    skipped: [
      ...PARITY_POSITION_PROPERTIES,
      ...PARITY_INLINE_PADDING_PROPERTIES,
    ],
  },
  {
    name: NAME.TEMPLATE_ROW,
    locator: firstRow(),
    skipped: [...BELOW_TOOLBAR_PROPERTIES, ...ROW_BORDER_PROPERTIES] as const,
  },
  {
    name: NAME.TEMPLATE_NAME,
    locator: page.getByRole('link', { name: FIRST_TITLE }),
    skipped: LINK_PROPERTIES,
  },
  {
    name: NAME.TEMPLATE_KIND,
    locator: firstRow().getByRole('cell').nth(2),
    skipped: CELL_PROPERTIES,
  },
  {
    name: NAME.TEMPLATE_USED_BY,
    locator: firstRow().getByRole('cell').nth(3),
    skipped: CELL_PROPERTIES,
  },
  {
    name: NAME.ROW_MENU_BUTTON,
    locator: page.getByRole('button', rowMenuName(FIRST_TITLE)),
    skipped: ROW_MENU_BUTTON_PROPERTIES,
  },
  {
    name: NAME.LIST_COUNT,
    locator: page.getByText(
      t('count', { count: MOCK_TEMPLATE_BOARD_ROWS.length }),
    ),
    skipped: [...PARITY_WIDTH_PROPERTIES, ...BELOW_TOOLBAR_PROPERTIES] as const,
  },
];

describe(`<${ContentListView.name}/> against the Templates board`, () => {
  beforeEach(async () => {
    await renderTemplates();
  });

  it('matches the board at the desktop width', async () => {
    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: listElements(),
      outdatedOnBoard: TEMPLATES_BOARD_OUT_OF_DATE,
    });
  });

  it('matches the board with a row menu open', async () => {
    await page
      .getByRole('button', rowMenuName(MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE))
      .click();

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.ROW_MENU,
          locator: page.getByRole('menu'),
          skipped: PARITY_GEOMETRY_PROPERTIES,
        },
      ],
      outdatedOnBoard: TEMPLATES_BOARD_OUT_OF_DATE,
    });
  });
});
