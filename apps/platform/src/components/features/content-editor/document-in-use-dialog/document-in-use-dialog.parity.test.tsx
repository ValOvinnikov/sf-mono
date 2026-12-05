import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { DOCUMENT_IN_USE_ACTION } from '@platform/constants/content-revert';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import {
  PARITY_BOARD,
  PARITY_BOARD_PATH,
} from '@platform/constants/parity-board';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import {
  TEMPLATE_FLOWS_BOARD_ANCHOR as ANCHOR,
  TEMPLATE_FLOWS_BOARD_PARITY_NAME as NAME,
} from '@platform/constants/template-parity';
import { mockDocumentInUsePlace } from '@platform/testing/content-editor/document-in-use-fixtures';
import {
  MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE,
  TEMPLATE_FLOWS_BOARD_OUT_OF_DATE,
} from '@platform/testing/content-editor/template-board-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { page } from 'vitest/browser';

import { DocumentInUseDialog } from './document-in-use-dialog';

const t = makeEnTranslator('contentEditor.inUse');
const PAGE_LIST_PROPERTIES = [
  'top',
  'width',
  'height',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'border-top-left-radius',
  'border-top-right-radius',
  'border-bottom-right-radius',
  'border-bottom-left-radius',
] as const;
const MOCK_PAGE_PLACES = ['Northwind Bank', 'Harbour Logistics'].map((title) =>
  mockDocumentInUsePlace({
    title,
    type: ADDED_PAGE_TYPE,
    section: CONTENT_SECTION.PAGES,
    fieldCopyKey: undefined,
  }),
);

describe(`<${DocumentInUseDialog.name}/> against the Template flows board`, () => {
  it('matches the board’s refused delete of a template pages use', async () => {
    await renderScreen(
      <DocumentInUseDialog
        title={MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE}
        action={DOCUMENT_IN_USE_ACTION.DELETE}
        places={MOCK_PAGE_PLACES}
        returnFocusId=""
        onClose={vi.fn()}
      />,
      PREVIEW_DEVICE.DESKTOP,
    );

    await expectScreenMatchesBoard({
      board: PARITY_BOARD_PATH[PARITY_BOARD.TEMPLATE_FLOWS],
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.DELETE_REFUSED_PAGES,
          locator: page.getByRole('list'),
          skipped: PAGE_LIST_PROPERTIES,
          anchor: {
            name: ANCHOR.DELETE_REFUSED,
            locator: page.getByRole('alertdialog', {
              name: t('title', { title: MOCK_TEMPLATE_BOARD_OPEN_MENU_TITLE }),
            }),
          },
        },
      ],
      outdatedOnBoard: TEMPLATE_FLOWS_BOARD_OUT_OF_DATE,
    });
  });
});
