import {
  PARITY_BOARD,
  PARITY_BOARD_PATH,
} from '@platform/constants/parity-board';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import {
  TEMPLATE_FLOWS_BOARD_ANCHOR as ANCHOR,
  TEMPLATE_FLOWS_BOARD_PARITY_NAME as NAME,
} from '@platform/constants/template-parity';
import {
  MOCK_TEMPLATE_BOARD_NEW_TITLE,
  MOCK_TEMPLATE_BOARD_ROWS,
  TEMPLATE_FLOWS_BOARD_OUT_OF_DATE,
} from '@platform/testing/content-editor/template-board-fixtures';
import {
  MOCK_TEMPLATE_LIST_PATH,
  mockTemplateListPage,
} from '@platform/testing/content-editor/template-list-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { page } from 'vitest/browser';

import { NewTemplateDialog } from './new-template-dialog';

const t = makeEnTranslator('templateList.new');
const BELOW_HEADER_PROPERTIES = ['top', 'width'] as const;

describe(`<${NewTemplateDialog.name}/> against the Template flows board`, () => {
  it('matches the board’s New template dialog', async () => {
    await renderScreen(
      <NewTemplateDialog
        tenantId={MOCK_TENANT_ID}
        listPath={MOCK_TEMPLATE_LIST_PATH}
        kinds={TEMPLATE_KIND_TYPES}
        copySources={mockTemplateListPage(MOCK_TEMPLATE_BOARD_ROWS).copySources}
        isOpen={true}
        onClose={vi.fn()}
      />,
      PREVIEW_DEVICE.DESKTOP,
    );
    await page
      .getByRole('textbox', { name: t('nameLabel') })
      .fill(MOCK_TEMPLATE_BOARD_NEW_TITLE);
    const anchor = {
      name: ANCHOR.NEW_TEMPLATE,
      locator: page.getByRole('dialog', { name: t('title') }),
    };

    await expectScreenMatchesBoard({
      board: PARITY_BOARD_PATH[PARITY_BOARD.TEMPLATE_FLOWS],
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.NEW_TEMPLATE_NAME,
          locator: page.getByRole('textbox', { name: t('nameLabel') }),
          skipped: BELOW_HEADER_PROPERTIES,
        },
        {
          name: NAME.NEW_TEMPLATE_KIND,
          locator: page.getByRole('combobox', { name: t('usedForLabel') }),
          skipped: BELOW_HEADER_PROPERTIES,
        },
        {
          name: NAME.NEW_TEMPLATE_START,
          locator: page.getByRole('radiogroup', { name: t('startLabel') }),
          skipped: [...BELOW_HEADER_PROPERTIES, 'height'] as const,
        },
      ].map((element) => ({ ...element, anchor })),
      outdatedOnBoard: TEMPLATE_FLOWS_BOARD_OUT_OF_DATE,
    });
  });
});
