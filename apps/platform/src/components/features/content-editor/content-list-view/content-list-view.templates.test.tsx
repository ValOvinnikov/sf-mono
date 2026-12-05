import { NewTemplateAction } from '@platform/components/features/content-editor/template-list-page/components/new-template-action/new-template-action';
import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { createTemplateAction } from '@platform/server/content/create-template-action';
import { renameTemplateAction } from '@platform/server/content/rename-template-action';
import {
  MOCK_NEW_DOCUMENT_ID,
  mockContentTrashLink,
} from '@platform/testing/content-editor/list-fixtures';
import { renderAsViewer } from '@platform/testing/content-editor/render-as-viewer';
import { rowMenuName } from '@platform/testing/content-editor/row-menu-name';
import {
  MOCK_HOME_TEMPLATE_TYPE,
  MOCK_TEMPLATE_LIST_PATH,
  mockTemplateListPage,
  mockTemplateListQuery,
  mockTemplateListRow,
  mockTemplateListTarget,
} from '@platform/testing/content-editor/template-list-fixtures';
import {
  customRender,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { loadDocument } from '@platform/utils/load-document/load-document';
import { templateListHref } from '@platform/utils/template-list-query/template-list-query';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { ContentListView } from './content-list-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-template-action');
vi.mock('@platform/server/content/rename-template-action');
vi.mock('@platform/server/content/duplicate-content-document-action');
vi.mock('@platform/server/content/move-content-document-to-trash-action');
vi.mock('@platform/utils/load-document/load-document');

const t = makeEnTranslator('templateList');
const tModules = makeEnTranslator('moduleList');
const tKinds = makeEnTranslator('templateEditor.kinds');
const tSection = makeEnTranslator('contentEditor.sections.templates');
const tTrash = makeEnTranslator('contentEditor.trash');
const MOCK_TARGET = mockTemplateListTarget();
const MOCK_USED_ROW = mockTemplateListRow({ useCount: 3 });
const MOCK_UNUSED_ROW = mockTemplateListRow();
const MOCK_HOME_ROW = mockTemplateListRow({
  type: MOCK_HOME_TEMPLATE_TYPE,
  isOnlyOfKind: true,
});
const MOCK_ROWS = [MOCK_USED_ROW, MOCK_UNUSED_ROW, MOCK_HOME_ROW];
const MOCK_NEW_NAME = 'Event';

const setup = customRender(ContentListView, {
  target: MOCK_TARGET,
  query: mockTemplateListQuery(),
  list: mockTemplateListPage(MOCK_ROWS),
  trash: mockContentTrashLink(),
  actions: (
    <NewTemplateAction
      tenantId={MOCK_TARGET.tenantId}
      listPath={MOCK_TEMPLATE_LIST_PATH}
      copySources={mockTemplateListPage(MOCK_ROWS).copySources}
    />
  ),
});

const rowOf = (title: TMaybeUndefined<string>) =>
  screen.getByRole('row', { name: new RegExp(title ?? '') });

const copyOfName = (title: TMaybeUndefined<string>) =>
  t('new.copyOf', { title: title ?? '' });

const openRowMenu = async (user: UserEvent, title: TMaybeUndefined<string>) => {
  const menuButton = screen.getByRole('button', rowMenuName(title ?? ''));
  await user.click(menuButton);
};

describe(`<${ContentListView.name}/> for templates`, () => {
  let user: UserEvent;
  let push: Mock;
  let refresh: Mock;

  beforeEach(() => {
    user = userEvent.setup();
    ({ push, refresh } = mockLocaleRouter());
    vi.mocked(createTemplateAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
    vi.mocked(renameTemplateAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
  });

  describe('as an owner', () => {
    beforeEach(() => {
      setup();
    });

    it('says what kind of page a template is for', () => {
      const kind = within(rowOf(MOCK_HOME_ROW.title)).getByText(
        tKinds(`${MOCK_HOME_TEMPLATE_TYPE}.name`),
      );

      expect(kind).toBeVisible();
    });

    it('counts the pages a template is used by', () => {
      const usedBy = within(rowOf(MOCK_USED_ROW.title)).getByText(
        tModules('pageCount', { count: MOCK_USED_ROW.useCount }),
      );

      expect(usedBy).toBeVisible();
    });

    it('says when no page uses a template yet', () => {
      const usedBy = within(rowOf(MOCK_UNUSED_ROW.title)).getByText(
        t('notUsed'),
      );

      expect(usedBy).toBeVisible();
    });

    it('counts the templates shown', () => {
      const count = screen.getByText(t('count', { count: MOCK_ROWS.length }));

      expect(count).toBeVisible();
    });

    it('keeps the chosen kind in the address', async () => {
      const kindFilter = screen.getByRole('combobox', {
        name: t('columnUsedFor'),
      });
      await user.click(kindFilter);
      const homeKind = screen.getByRole('option', {
        name: tKinds(`${MOCK_HOME_TEMPLATE_TYPE}.name`),
      });

      await user.click(homeKind);

      expect(push).toHaveBeenCalledExactlyOnceWith(
        templateListHref(
          MOCK_TEMPLATE_LIST_PATH,
          mockTemplateListQuery({ kind: MOCK_HOME_TEMPLATE_TYPE }),
        ),
      );
    });

    it('turns Delete off for the only template of a kind and says why', async () => {
      await openRowMenu(user, MOCK_HOME_ROW.title);

      const remove = screen.getByRole('menuitem', {
        name: new RegExp(tTrash('deleteButton')),
      });

      expect(remove).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
      expect(remove).toHaveTextContent(
        t('onlyOfKind', {
          kindPlural: tKinds(`${MOCK_HOME_TEMPLATE_TYPE}.other`),
        }),
      );
    });

    it('renames a template', async () => {
      await openRowMenu(user, MOCK_UNUSED_ROW.title);
      const renameItem = screen.getByRole('menuitem', {
        name: t('rename.action'),
      });
      await user.click(renameItem);
      const dialog = screen.getByRole('dialog', { name: t('rename.title') });
      const name = within(dialog).getByRole('textbox', {
        name: t('rename.nameLabel'),
      });
      const save = within(dialog).getByRole('button', {
        name: t('rename.save'),
      });
      await user.clear(name);
      await user.type(name, MOCK_NEW_NAME);

      await user.click(save);

      expect(renameTemplateAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TARGET.tenantId,
        MOCK_UNUSED_ROW.id,
        MOCK_NEW_NAME,
      );
      expect(refresh).toHaveBeenCalledOnce();
    });

    describe('in the New template dialog', () => {
      let dialog: HTMLElement;

      beforeEach(async () => {
        const newTemplate = screen.getByRole('button', {
          name: tSection('newAction'),
        });
        await user.click(newTemplate);
        dialog = screen.getByRole('dialog', { name: t('new.title') });
        const name = within(dialog).getByRole('textbox', {
          name: t('new.nameLabel'),
        });
        await user.type(name, MOCK_NEW_NAME);
      });

      const create = async () => {
        const createButton = within(dialog).getByRole('button', {
          name: t('new.createAction'),
        });
        await user.click(createButton);
      };

      it('makes a new page template and opens it', async () => {
        await create();

        expect(createTemplateAction).toHaveBeenCalledExactlyOnceWith(
          MOCK_TARGET.tenantId,
          {
            title: MOCK_NEW_NAME,
            type: PAGE_TEMPLATE_TYPE,
            copyOfId: undefined,
          },
        );
        await waitFor(() =>
          expect(loadDocument).toHaveBeenCalledExactlyOnceWith(
            contentDocumentHref(MOCK_TEMPLATE_LIST_PATH, MOCK_NEW_DOCUMENT_ID),
          ),
        );
      });

      it('starts a new template from a copy of one of its kind', async () => {
        const copy = within(dialog).getByRole('radio', {
          name: copyOfName(MOCK_USED_ROW.title),
        });
        await user.click(copy);

        await create();

        expect(createTemplateAction).toHaveBeenCalledExactlyOnceWith(
          MOCK_TARGET.tenantId,
          {
            title: MOCK_NEW_NAME,
            type: PAGE_TEMPLATE_TYPE,
            copyOfId: MOCK_USED_ROW.id,
          },
        );
      });

      it('offers copies only of templates for the chosen kind', () => {
        const homeCopy = within(dialog).queryByRole('radio', {
          name: copyOfName(MOCK_HOME_ROW.title),
        });

        expect(homeCopy).not.toBeInTheDocument();
      });
    });
  });

  describe('as an editor', () => {
    beforeEach(() => {
      renderAsViewer(
        <ContentListView
          target={MOCK_TARGET}
          query={mockTemplateListQuery()}
          list={mockTemplateListPage(MOCK_ROWS)}
          trash={mockContentTrashLink()}
          actions={
            <NewTemplateAction
              tenantId={MOCK_TARGET.tenantId}
              listPath={MOCK_TEMPLATE_LIST_PATH}
              copySources={[]}
            />
          }
        />,
      );
    });

    it('lists the templates', () => {
      const row = rowOf(MOCK_USED_ROW.title);

      expect(row).toBeVisible();
    });

    it('offers no New template', () => {
      const newTemplate = screen.queryByRole('button', {
        name: tSection('newAction'),
      });

      expect(newTemplate).not.toBeInTheDocument();
    });

    it('offers no row actions', () => {
      const menu = screen.queryByRole(
        'button',
        rowMenuName(MOCK_USED_ROW.title ?? ''),
      );

      expect(menu).not.toBeInTheDocument();
    });
  });
});
