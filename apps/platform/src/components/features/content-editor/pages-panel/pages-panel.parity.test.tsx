import { PAGES_PANEL_PUBLISH_ROW_TEST_ID } from '@platform/constants/pages-panel';
import { PARITY_BOARD, PARITY_BOARD_PATH } from '@platform/constants/parity';
import {
  PARITY_GEOMETRY_PROPERTIES,
  PARITY_INLINE_PADDING_PROPERTIES,
  PARITY_POSITION_PROPERTIES,
  PARITY_WIDTH_PROPERTIES,
} from '@platform/constants/parity-properties';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import {
  SECTION_BUILDER_BOARD_PANEL_ANCHOR,
  SECTION_BUILDER_BOARD_PARITY_NAME as NAME,
} from '@platform/constants/section-builder-parity';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  MOCK_GUIDE_PAGE_TITLE,
  mockPageTreeTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import {
  MOCK_BOARD_NEXT_PAGE_TITLE,
  MOCK_BOARD_OPEN_PAGE,
  MOCK_BOARD_OPEN_PAGE_TITLE,
  MOCK_PAGES_PANEL_BOARD_GUIDE,
} from '@platform/testing/content-editor/pages-panel-board-fixtures';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { page } from 'vitest/browser';

import { PagesPanel } from './pages-panel';
import { PagesPanelMemoryProvider } from './pages-panel-memory';

const t = makeEnTranslator('pagesPanel');
const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.SECTION_BUILDER];
const PANEL_LABEL = t('label', { title: MOCK_GUIDE_PAGE_TITLE });

const renderPanel = (isInitiallyHidden: boolean) =>
  renderScreen(
    inContentDocumentForm(
      <PagesPanelMemoryProvider isInitiallyHidden={isInitiallyHidden}>
        <PagesPanel
          top={MOCK_PAGES_PANEL_BOARD_GUIDE}
          openId={MOCK_BOARD_OPEN_PAGE.id}
          target={mockPageTreeTarget()}
        >
          <div />
        </PagesPanel>
      </PagesPanelMemoryProvider>,
      { document: mockLandingPageDocument({ _id: MOCK_BOARD_OPEN_PAGE.id }) },
    ),
    PREVIEW_DEVICE.DESKTOP,
  );

const panel = () =>
  page
    .getByRole('navigation', { name: PANEL_LABEL })
    .getByRole('region', { name: new RegExp(`^${MOCK_GUIDE_PAGE_TITLE}`) });

const anchor = () => ({
  name: SECTION_BUILDER_BOARD_PANEL_ANCHOR,
  locator: panel(),
});

const pageLink = (title: string) =>
  panel().getByRole('link', { name: new RegExp(`^${title}`) });

describe(`<${PagesPanel.name}/> against the SectionBuilder board`, () => {
  it('matches the board’s pages panel beside the editor', async () => {
    await renderPanel(false);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.GUIDE_PANEL,
          locator: panel(),
          skipped: PARITY_GEOMETRY_PROPERTIES,
        },
        {
          name: NAME.GUIDE_PANEL_COLLAPSE,
          locator: panel().getByRole('button', { name: t('hide') }),
          anchor: anchor(),
          skipped: PARITY_INLINE_PADDING_PROPERTIES,
        },
        {
          name: NAME.GUIDE_FIND,
          locator: panel().getByRole('searchbox'),
          anchor: anchor(),
          skipped: PARITY_INLINE_PADDING_PROPERTIES,
        },
        {
          name: NAME.GUIDE_TOP_ROW,
          locator: pageLink(MOCK_GUIDE_PAGE_TITLE),
          anchor: anchor(),
          skipped: [
            ...PARITY_WIDTH_PROPERTIES,
            ...PARITY_INLINE_PADDING_PROPERTIES,
          ],
        },
        {
          name: NAME.GUIDE_ROW_CURRENT,
          locator: pageLink(MOCK_BOARD_OPEN_PAGE_TITLE),
          anchor: anchor(),
          skipped: PARITY_WIDTH_PROPERTIES,
        },
        {
          name: NAME.GUIDE_ROW,
          locator: pageLink(MOCK_BOARD_NEXT_PAGE_TITLE),
          anchor: anchor(),
          skipped: PARITY_WIDTH_PROPERTIES,
        },
        {
          name: NAME.GUIDE_ADD_PAGE,
          locator: panel().getByRole('button', { name: t('addPage') }),
          anchor: anchor(),
        },
        {
          name: NAME.GUIDE_PUBLISH_ALL,
          locator: page.getByTestId(PAGES_PANEL_PUBLISH_ROW_TEST_ID),
          anchor: anchor(),
        },
      ],
    });
  });

  it('matches the board’s show button while the panel is hidden', async () => {
    await renderPanel(true);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.GUIDE_PANEL_EXPAND,
          locator: page.getByRole('button', { name: t('show') }),
          skipped: [
            ...PARITY_POSITION_PROPERTIES,
            ...PARITY_INLINE_PADDING_PROPERTIES,
          ],
        },
      ],
    });
  });
});
