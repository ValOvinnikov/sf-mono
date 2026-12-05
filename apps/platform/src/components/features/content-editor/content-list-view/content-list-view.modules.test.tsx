import { NewModuleAction } from '@platform/components/features/content-editor/module-list-page/components/new-module-action/new-module-action';
import { ARIA_ROLE } from '@platform/constants/aria-role';
import {
  CONTENT_FIELD_LOCK,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { MODULE_LIST_FILTER } from '@platform/constants/module-list';
import messages from '@platform/i18n/messages/en.json';
import { createModuleAction } from '@platform/server/content/create-module-action';
import { untranslatedFilterName } from '@platform/testing/content-editor/content-language-fixtures';
import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_NEW_DOCUMENT_ID,
  mockContentListTarget,
  mockContentTrashLink,
} from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_MODULE_LIST_PATH,
  mockModuleListPage,
  mockModuleListQuery,
} from '@platform/testing/content-editor/module-list-fixtures';
import {
  mockModuleListRow,
  mockModuleUses,
  mockUsePages,
} from '@platform/testing/content-editor/module-row-fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_HERO_MODULE_TYPE,
  MOCK_PRICING_MODULE_TYPE,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockSharedChangePage } from '@platform/testing/content-editor/shared-change-page-fixtures';
import { customRender, screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { contentDocumentHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { contentModelCopy } from '@platform/utils/content-model-copy/content-model-copy';
import { loadDocument } from '@platform/utils/load-document/load-document';
import { moduleListHref } from '@platform/utils/module-list-query/module-list-query';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  LOCALE_ISO_CODES,
  MODULE_KIND,
  MODULE_PACK,
} from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { ContentListView } from './content-list-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-module-action');
vi.mock('@platform/utils/load-document/load-document');

const t = makeEnTranslator('moduleList');
const tPicker = makeEnTranslator('modulePicker');
const tSection = makeEnTranslator('contentEditor.sections.modules');
const tGrowth = makeEnTranslator('growthBadge');
const tModel = makeEnTranslator('contentModel');
const tEditor = makeEnTranslator('contentEditor');
const tLanguage = makeEnTranslator('languageNames');
const { NL } = LOCALE_ISO_CODES;
const MOCK_TEMPLATE = mockSharedChangePage();
const MOCK_PAGES = mockUsePages(4);
const MOCK_HERO_ROW = mockModuleListRow({
  type: MOCK_HERO_MODULE_TYPE,
  uses: mockModuleUses({ templates: [MOCK_TEMPLATE] }),
});
const MOCK_SHARED_ROW = mockModuleListRow({
  uses: mockModuleUses({ pages: MOCK_PAGES }),
});
const MOCK_UNUSED_ROW = mockModuleListRow();
const MOCK_LOCKED_ROW = mockModuleListRow({
  type: MOCK_PRICING_MODULE_TYPE,
  lock: CONTENT_FIELD_LOCK.NOT_ON_PLAN,
});
const MOCK_COUNTS = {
  [MODULE_LIST_FILTER.ALL]: 4,
  [MODULE_LIST_FILTER.SEVERAL]: 1,
  [MODULE_LIST_FILTER.ONE]: 1,
  [MODULE_LIST_FILTER.NONE]: 2,
  [MODULE_LIST_FILTER.UNTRANSLATED]: 1,
};
const MOCK_DUTCH_LIST = mockModuleListPage({
  counts: MOCK_COUNTS,
  sectionTotal: 4,
  translationLanguage: NL,
  isMultilingual: true,
});
const UNTRANSLATED_FILTER = untranslatedFilterName(
  MOCK_COUNTS[MODULE_LIST_FILTER.UNTRANSLATED],
);
const MOCK_TARGET = mockContentListTarget({
  section: CONTENT_SECTION.MODULES,
  listPath: MOCK_MODULE_LIST_PATH,
});

const setup = customRender(ContentListView, {
  target: MOCK_TARGET,
  query: mockModuleListQuery(),
  list: mockModuleListPage({
    groups: [
      { kind: MODULE_KIND.HEROES, rows: [MOCK_HERO_ROW] },
      {
        kind: MODULE_KIND.CONVERSION,
        rows: [MOCK_SHARED_ROW, MOCK_UNUSED_ROW, MOCK_LOCKED_ROW],
      },
    ],
    counts: MOCK_COUNTS,
    sectionTotal: 4,
  }),
  trash: mockContentTrashLink(),
  actions: (
    <NewModuleAction
      tenantId={MOCK_TARGET.tenantId}
      listPath={MOCK_MODULE_LIST_PATH}
      modelContext={{
        ...MOCK_CONTENT_MODEL_CONTEXT,
        entitledModulePacks: [MODULE_PACK.CORE],
      }}
    />
  ),
});

const untranslatedFilter = () =>
  screen.getByRole('button', { name: UNTRANSLATED_FILTER });

const rowOf = (title: string) =>
  screen.getByRole('row', { name: new RegExp(title) });

describe(`<${ContentListView.name}/> for modules`, () => {
  let user: UserEvent;
  let push: Mock;

  beforeEach(() => {
    user = userEvent.setup();
    ({ push } = mockLocaleRouter());
    vi.mocked(createModuleAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
  });

  describe('with modules of two kinds', () => {
    beforeEach(() => {
      setup();
    });

    it.each([MODULE_KIND.HEROES, MODULE_KIND.CONVERSION])(
      'heads the %s modules with their kind',
      (kind) => {
        const heading = screen.getByRole(ARIA_ROLE.ROWHEADER, {
          name: tPicker(`kind.${kind}`),
        });

        expect(heading).toBeVisible();
      },
    );

    it('names the type of each module', () => {
      const kind = within(rowOf(MOCK_HERO_ROW.title!)).getByText(
        tModel(contentModelCopy.typeTitle(MOCK_HERO_MODULE_TYPE)),
      );

      expect(kind).toBeVisible();
    });

    it('names the template a module is on', () => {
      const usedOn = within(rowOf(MOCK_HERO_ROW.title!)).getByText(
        t('usedOnTemplate', { title: MOCK_TEMPLATE.title! }),
      );

      expect(usedOn).toBeVisible();
    });

    it('counts the pages a module is on and names the first three', () => {
      const row = within(rowOf(MOCK_SHARED_ROW.title!));
      const titles = new Intl.ListFormat('en', { type: 'unit' }).format(
        MOCK_PAGES.slice(0, 3).map(({ title }) => title!),
      );

      expect(row.getByText(t('pageCount', { count: 4 }))).toBeVisible();
      expect(row.getByText(titles)).toBeVisible();
    });

    it('says when a module is on no page', () => {
      const usedOn = within(rowOf(MOCK_UNUSED_ROW.title!)).getByText(
        t('notUsed'),
      );

      expect(usedOn).toBeVisible();
    });

    it('marks a module type the plan does not include', () => {
      const badge = within(rowOf(MOCK_LOCKED_ROW.title!)).getByText(
        tGrowth('label'),
      );

      expect(badge).toBeVisible();
    });

    it('counts each usage filter', () => {
      const several = screen.getByRole('button', {
        name: t('usage.SEVERAL', {
          count: MOCK_COUNTS[MODULE_LIST_FILTER.SEVERAL],
        }),
      });

      expect(several).toBeVisible();
    });

    it('keeps the chosen usage filter in the address', async () => {
      const notUsed = screen.getByRole('button', {
        name: t('usage.NONE', { count: MOCK_COUNTS[MODULE_LIST_FILTER.NONE] }),
      });

      await user.click(notUsed);

      expect(push).toHaveBeenCalledExactlyOnceWith(
        moduleListHref(
          MOCK_MODULE_LIST_PATH,
          mockModuleListQuery({ filter: MODULE_LIST_FILTER.NONE }),
        ),
      );
    });

    it('offers no not-translated filter in the default language', () => {
      const untranslated = screen.queryByRole('button', {
        name: UNTRANSLATED_FILTER,
      });

      expect(untranslated).not.toBeInTheDocument();
    });

    it('makes a new module and loads its editor afresh', async () => {
      const newModule = screen.getByRole('button', {
        name: tSection('newAction'),
      });
      await user.click(newModule);
      const dialog = screen.getByRole('dialog', {
        name: tPicker('newModuleTitle'),
      });
      const ctaName = messages.contentModel[MOCK_CTA_MODULE_TYPE].title;
      const ctaTile = within(dialog).getByRole('radio', { name: ctaName });
      await user.click(ctaTile);
      const add = within(dialog).getByRole('button', {
        name: tPicker('add', { name: ctaName }),
      });

      await user.click(add);

      expect(createModuleAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TARGET.tenantId,
        CONTENT_SECTION.MODULES,
        { type: MOCK_CTA_MODULE_TYPE },
      );
      expect(loadDocument).toHaveBeenCalledExactlyOnceWith(
        contentDocumentHref(MOCK_MODULE_LIST_PATH, MOCK_NEW_DOCUMENT_ID),
      );
    });
  });

  describe('in a language other than the default', () => {
    beforeEach(() => {
      setup({ list: MOCK_DUTCH_LIST });
    });

    it('counts the modules not translated into it', () => {
      expect(untranslatedFilter()).toBeVisible();
    });

    it('keeps the not-translated filter in the address', async () => {
      await user.click(untranslatedFilter());

      expect(push).toHaveBeenCalledExactlyOnceWith(
        moduleListHref(
          MOCK_MODULE_LIST_PATH,
          mockModuleListQuery({ filter: MODULE_LIST_FILTER.UNTRANSLATED }),
        ),
      );
    });
  });

  it('says when every module is translated into the chosen language', () => {
    setup({
      query: mockModuleListQuery({
        filter: MODULE_LIST_FILTER.UNTRANSLATED,
      }),
      list: {
        ...MOCK_DUTCH_LIST,
        filter: MODULE_LIST_FILTER.UNTRANSLATED,
      },
    });

    const empty = screen.getByText(
      tEditor('everythingTranslated', { language: tLanguage(NL) }),
    );

    expect(empty).toBeVisible();
  });

  it('says when the site has no modules yet', () => {
    setup({ list: mockModuleListPage({ counts: MOCK_COUNTS }) });

    const empty = screen.getByText(tSection('empty'));

    expect(empty).toBeVisible();
  });
});
