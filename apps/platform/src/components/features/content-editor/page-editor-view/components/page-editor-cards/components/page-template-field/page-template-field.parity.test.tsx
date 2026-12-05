import { ContentDocumentCard } from '@platform/components/features/content-editor/content-document-form/components/content-document-card/content-document-card';
import { PARITY_BOARD, PARITY_BOARD_PATH } from '@platform/constants/parity';
import {
  PARITY_GEOMETRY_PROPERTIES,
  PARITY_RADIUS_PROPERTIES,
} from '@platform/constants/parity-properties';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { TEMPLATE_OPTIONS_TEST_ID } from '@platform/constants/template-kinds';
import {
  TEMPLATE_FLOWS_BOARD_ANCHOR as ANCHOR,
  TEMPLATE_FLOWS_BOARD_PARITY_NAME as NAME,
} from '@platform/constants/template-parity';
import {
  mockLandingPageDocument,
  mockReference,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageTemplates } from '@platform/testing/content-editor/page-template-fixtures';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import {
  MOCK_PAGE_TEMPLATE_BOARD_OPTIONS,
  TEMPLATE_FLOWS_BOARD_OUT_OF_DATE,
} from '@platform/testing/content-editor/template-board-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { clickThenUnhover } from '@platform/testing/parity/click-then-unhover';
import type { TParityElement } from '@platform/testing/parity/compare-screen-with-board';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { TEMPLATE_FIELD } from '@shinefold/config/content-model';
import { page } from 'vitest/browser';

import { PageTemplateField } from './page-template-field';

const t = makeEnTranslator('pageEditor');
const tTemplate = makeEnTranslator('templateEditor');
const [MOCK_CHOSEN] = MOCK_PAGE_TEMPLATE_BOARD_OPTIONS;
const BELOW_WRAPPED_HINT_PROPERTIES = ['top', 'width'] as const;
const WRAPPED_LINK_PROPERTIES = [
  ...PARITY_GEOMETRY_PROPERTIES,
  ...PARITY_RADIUS_PROPERTIES,
] as const;

const templateSelect = () =>
  page.getByRole('combobox', { name: tTemplate('template') });

const expectMatchesBoard = (elements: Omit<TParityElement, 'anchor'>[]) =>
  expectScreenMatchesBoard({
    board: PARITY_BOARD_PATH[PARITY_BOARD.TEMPLATE_FLOWS],
    device: PREVIEW_DEVICE.DESKTOP,
    elements: elements.map((element) => ({
      ...element,
      anchor: {
        name: ANCHOR.PAGE_TEMPLATE,
        locator: page.getByRole('region', { name: t('pageCard') }),
      },
    })),
    outdatedOnBoard: TEMPLATE_FLOWS_BOARD_OUT_OF_DATE,
  });

describe(`<${PageTemplateField.name}/> against the Template flows board`, () => {
  beforeEach(async () => {
    await renderScreen(
      inContentDocumentForm(
        <ContentDocumentCard title={t('pageCard')} fieldNames={[]}>
          <PageTemplateField
            templates={mockPageTemplates(MOCK_PAGE_TEMPLATE_BOARD_OPTIONS)}
          />
        </ContentDocumentCard>,
        {
          document: mockLandingPageDocument({
            [TEMPLATE_FIELD]: mockReference(MOCK_CHOSEN!.id),
          }),
        },
      ),
      PREVIEW_DEVICE.DESKTOP,
    );
  });

  it('matches the board’s Template field on a page', async () => {
    await expectMatchesBoard([
      {
        name: NAME.TEMPLATE_SELECT,
        locator: templateSelect(),
        skipped: BELOW_WRAPPED_HINT_PROPERTIES,
      },
      {
        name: NAME.EDIT_TEMPLATE_LINK,
        locator: page.getByRole('link', { name: t('editThisTemplate') }),
        skipped: WRAPPED_LINK_PROPERTIES,
      },
    ]);
  });

  it('matches the board’s list of templates', async () => {
    await clickThenUnhover(templateSelect());

    await expectMatchesBoard([
      {
        name: NAME.TEMPLATE_OPTIONS,
        locator: page.getByTestId(TEMPLATE_OPTIONS_TEST_ID),
        skipped: BELOW_WRAPPED_HINT_PROPERTIES,
      },
    ]);
  });
});
