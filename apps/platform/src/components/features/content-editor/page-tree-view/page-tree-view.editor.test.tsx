import { arrangePageTreeActions } from '@platform/testing/content-editor/arrange-page-tree-actions';
import { mockContentTrashLink } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_LANDING_TEMPLATE_TYPE,
  MOCK_PAGE_TITLE,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  MOCK_ADDED_PAGE_TITLE,
  mockPageTreeInitial,
  mockPageTreeRow,
  mockPageTreeViewTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { renderAsViewer } from '@platform/testing/content-editor/render-as-viewer';
import { rowMenuName } from '@platform/testing/content-editor/row-menu-name';
import { screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PageTreeView } from './page-tree-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-content-document-action');
vi.mock('@platform/server/content/duplicate-content-document-action');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/move-content-document-to-trash-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/reorder-section-pages-action');

const t = makeEnTranslator('pageTree');
const tList = makeEnTranslator('contentList');
const tEditor = makeEnTranslator('contentEditor');

describe(`<${PageTreeView.name}/> for an editor`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    arrangePageTreeActions();
    renderAsViewer(
      <PageTreeView
        target={mockPageTreeViewTarget()}
        tree={{
          site: [
            mockPageTreeRow({
              type: MOCK_LANDING_TEMPLATE_TYPE,
              title: MOCK_PAGE_TITLE,
            }),
          ],
          added: [mockPageTreeRow({ title: MOCK_ADDED_PAGE_TITLE })],
          legal: [],
        }}
        initial={mockPageTreeInitial()}
        translationLanguage={undefined}
        trash={mockContentTrashLink()}
      />,
    );
  });

  it('offers New page', () => {
    const newPage = screen.getByRole('button', {
      name: tEditor('sections.pages.newAction'),
    });

    expect(newPage).toBeInTheDocument();
  });

  it('offers no row menu on an owner-only row', async () => {
    const siteTab = screen.getByRole('tab', {
      name: new RegExp(`^${t('groups.SITE')}`),
    });

    await user.click(siteTab);
    const row = screen.getByRole('link', { name: MOCK_PAGE_TITLE });
    const rowMenu = screen.queryByRole('button', rowMenuName(MOCK_PAGE_TITLE));

    expect(row).toBeInTheDocument();
    expect(rowMenu).not.toBeInTheDocument();
  });

  it('leaves Delete out of a page’s row menu and keeps Duplicate', async () => {
    const rowMenu = screen.getByRole(
      'button',
      rowMenuName(MOCK_ADDED_PAGE_TITLE),
    );

    await user.click(rowMenu);
    const menu = await screen.findByRole('menu');
    const items = within(menu)
      .getAllByRole('menuitem')
      .map(({ textContent }) => textContent);

    expect(items).toContain(tList('duplicateAction'));
    expect(items).not.toContain(tEditor('trash.deleteButton'));
  });
});
