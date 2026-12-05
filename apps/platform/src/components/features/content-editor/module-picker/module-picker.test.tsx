import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { MODULE_PICKER_REFUSAL } from '@platform/constants/module-picker';
import { ContentViewerProvider } from '@platform/context/content-viewer-provider';
import messages from '@platform/i18n/messages/en.json';
import { EDITOR_CONTENT_VIEWER } from '@platform/testing/content-editor/content-viewers';
import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_FAQ_MODULE_TYPE,
  MOCK_NEW_MODULE_ID,
  MOCK_PRICING_MODULE_TYPE,
  mockLandingPageDocument,
  mockLibraryModule,
  mockModulePickerActions,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { renderInContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import {
  renderWithIntl,
  screen,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import type { TContentViewer } from '@platform/utils/content-permissions/content-permissions';
import { adminRoutes } from '@platform/utils/routes/routes';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  CAPABILITY,
  LOCALE_ISO_CODES,
  MODULE_PACK,
} from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { ModulePicker } from './module-picker';
import {
  ModulePickerActionsContext,
  type TModulePickerActions,
} from './module-picker-actions-context';
import type { TModulePickerChoice } from './use-module-picker';

vi.mock('@platform/i18n/base-navigation');

const pickerFaker = createMockFaker(8482);
const t = makeEnTranslator('modulePicker');
const tTabs = makeEnTranslator('viewTabs');
const tList = makeEnTranslator('contentList');
const tLanguage = makeEnTranslator('languageNames');
const MOCK_PAGE_TITLE = pickerFaker.lorem.words(2);
const MOCK_NEWSLETTER_MODULE_TYPE = 'module_newsletter';
const FAQ_NAME = messages.contentModel.module_faq.title;
const MOCK_ACCEPTED_TYPES = [
  MOCK_FAQ_MODULE_TYPE,
  MOCK_CTA_MODULE_TYPE,
  MOCK_PRICING_MODULE_TYPE,
  MOCK_NEWSLETTER_MODULE_TYPE,
];
const MOCK_LIBRARY_TITLE = pickerFaker.lorem.words(3);
const { EN, NL } = LOCALE_ISO_CODES;
const MOCK_LIBRARY_MODULE = mockLibraryModule({
  title: MOCK_LIBRARY_TITLE,
  languages: [EN, NL],
  missingLanguages: [NL],
});
const MOCK_PLACED_MODULE = mockLibraryModule();
const MOCK_ERROR = new Error(pickerFaker.lorem.sentence());
const MOCK_SHARED_WORD = pickerFaker.string.alpha(10);
const MOCK_OPEN_TITLE = `${MOCK_SHARED_WORD} ${pickerFaker.string.alpha(6)}`;
const MOCK_LOCKED_TITLE = `${MOCK_SHARED_WORD} ${pickerFaker.string.alpha(6)}`;
const MOCK_NARROWED_MODULES = [
  mockLibraryModule({ type: MOCK_CTA_MODULE_TYPE, title: MOCK_OPEN_TITLE }),
  mockLibraryModule({ title: MOCK_LOCKED_TITLE }),
  mockLibraryModule({
    type: MOCK_CTA_MODULE_TYPE,
    title: pickerFaker.string.alpha(14),
  }),
];
const PICKED_FAQ_NAME = t('add', { name: FAQ_NAME });

let user: UserEvent;
let actions: Required<TModulePickerActions>;
let handleAdd: Mock<(choice: TModulePickerChoice) => void>;
let handleClose: Mock<() => void>;

const MOCK_PICKER_CONTEXT = {
  ...MOCK_CONTENT_MODEL_CONTEXT,
  entitledModulePacks: [MODULE_PACK.CORE],
};

const renderPicker = (
  placedOnceTypes: ReadonlySet<string> = new Set(),
  viewer: TContentViewer = { canManage: true },
) =>
  renderInContentDocumentForm(
    <ContentViewerProvider value={viewer}>
      <ModulePickerActionsContext value={actions}>
        <ModulePicker
          isOpen={true}
          onClose={handleClose}
          acceptedTypes={MOCK_ACCEPTED_TYPES}
          excludedIds={new Set([MOCK_PLACED_MODULE.id])}
          scope={{
            context: MOCK_PICKER_CONTEXT,
            pageTitle: MOCK_PAGE_TITLE,
            placedOnceTypes,
          }}
          onAdd={handleAdd}
        />
      </ModulePickerActionsContext>
    </ContentViewerProvider>,
    {
      document: mockLandingPageDocument({ title: MOCK_PAGE_TITLE }),
      context: MOCK_PICKER_CONTEXT,
    },
  );

const tile = (name: string) => screen.getByRole('radio', { name });

const addButton = (name: string) => screen.getByRole('button', { name });

const findLoadedLibraryTab = () =>
  screen.findByRole('tab', { name: t('libraryTab', { count: 1 }) });

beforeEach(() => {
  user = userEvent.setup();
  actions = mockModulePickerActions([MOCK_LIBRARY_MODULE, MOCK_PLACED_MODULE]);
  handleAdd = vi.fn();
  handleClose = vi.fn();
});

describe(`<${ModulePicker.name}/>`, () => {
  describe('on the new module tab', () => {
    beforeEach(async () => {
      renderPicker();
      await findLoadedLibraryTab();
    });

    it('groups the accepted module types under their kind', () => {
      const explainers = screen.getByRole('radiogroup', {
        name: t('kind.EXPLAINERS'),
      });
      const heroes = screen.queryByRole('heading', { name: t('kind.HEROES') });

      expect(explainers).toBeVisible();
      expect(heroes).not.toBeInTheDocument();
    });

    it('keeps Add disabled until a module type is chosen', () => {
      const add = addButton(t('addSection'));

      expect(add).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    });

    it('does not choose a module type the plan does not include', async () => {
      const pricing = tile(messages.contentModel.module_pricing.title);

      await user.click(pricing);

      expect(pricing).toHaveAttribute(ARIA_ATTRIBUTE.CHECKED, String(false));
    });

    it('offers the Growth plan for a module type the plan does not include', () => {
      const upgrade = screen.getByRole('link', { name: t('seeGrowth') });

      expect(upgrade).toBeVisible();
    });

    it('links to Features for a module type whose feature is off', () => {
      const featureLink = screen.getByRole('link', {
        name: t('featureOff', {
          feature: messages.featuresSettings.toggleLabel[CAPABILITY.NEWSLETTER],
        }),
      });

      expect(featureLink).toHaveAttribute(
        'href',
        adminRoutes.dashboardFeatures(),
      );
    });

    it('closes on Escape', async () => {
      await user.keyboard(USER_EVENT_KEY.ESCAPE);

      expect(handleClose).toHaveBeenCalledOnce();
    });
  });

  it('gives an editor no link to Features for a module type whose feature is off', async () => {
    renderPicker(new Set(), EDITOR_CONTENT_VIEWER);
    await findLoadedLibraryTab();

    const featureLink = screen.queryByRole('link', {
      name: t('featureOff', {
        feature: messages.featuresSettings.toggleLabel[CAPABILITY.NEWSLETTER],
      }),
    });

    expect(featureLink).not.toBeInTheDocument();
  });

  describe('adding a new module', () => {
    beforeEach(async () => {
      renderPicker();
      await findLoadedLibraryTab();
      const faq = tile(FAQ_NAME);
      await user.click(faq);
    });

    it('creates the module titled for the page and adds it', async () => {
      const add = addButton(PICKED_FAQ_NAME);

      await user.click(add);

      expect(actions.createModule).toHaveBeenCalledWith({
        type: MOCK_FAQ_MODULE_TYPE,
        pageTitle: MOCK_PAGE_TITLE,
      });
      expect(handleAdd).toHaveBeenCalledWith({
        id: MOCK_NEW_MODULE_ID,
        type: MOCK_FAQ_MODULE_TYPE,
      });
    });

    it('explains why a refused module was not added', async () => {
      vi.mocked(actions.createModule).mockResolvedValue({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: MODULE_PICKER_REFUSAL.LOCKED,
      });
      const add = addButton(PICKED_FAQ_NAME);

      await user.click(add);

      const refusal = await screen.findByText(t('refusal.LOCKED'));
      expect(refusal).toBeVisible();
      expect(handleAdd).not.toHaveBeenCalled();
    });
    it('says the module was not added when creating it fails', async () => {
      vi.mocked(actions.createModule).mockRejectedValue(MOCK_ERROR);
      const add = addButton(PICKED_FAQ_NAME);

      await user.click(add);

      const failure = await screen.findByText(t('addFailed'));
      expect(failure).toBeVisible();
      expect(handleAdd).not.toHaveBeenCalled();
    });
  });

  describe('making a module outside a page', () => {
    beforeEach(async () => {
      renderWithIntl(
        <ModulePickerActionsContext value={actions}>
          <ModulePicker
            isOpen={true}
            onClose={handleClose}
            acceptedTypes={MOCK_ACCEPTED_TYPES}
            scope={{ context: MOCK_PICKER_CONTEXT }}
            onAdd={handleAdd}
          />
        </ModulePickerActionsContext>,
      );
      await user.click(tile(FAQ_NAME));
    });

    it('opens on the new module tiles alone', () => {
      const dialog = screen.getByRole('dialog', { name: t('newModuleTitle') });
      const tab = screen.queryByRole('tab');

      expect(dialog).toBeVisible();
      expect(tab).not.toBeInTheDocument();
      expect(actions.listLibraryModules).not.toHaveBeenCalled();
    });

    it('creates the module without a page title', async () => {
      await user.click(addButton(PICKED_FAQ_NAME));

      expect(actions.createModule).toHaveBeenCalledWith({
        type: MOCK_FAQ_MODULE_TYPE,
      });
      expect(handleAdd).toHaveBeenCalledWith({
        id: MOCK_NEW_MODULE_ID,
        type: MOCK_FAQ_MODULE_TYPE,
      });
    });
  });

  describe('on the library tab', () => {
    beforeEach(async () => {
      renderPicker();
      const libraryTab = await findLoadedLibraryTab();
      await user.click(libraryTab);
    });

    it('leaves out modules already on the page', () => {
      const placed = screen.queryByRole('radio', {
        name: MOCK_PLACED_MODULE.title,
      });

      expect(placed).not.toBeInTheDocument();
    });

    it('marks a language a module is missing', () => {
      const missing = screen.getByText(
        tList('languageMissing', { language: tLanguage(NL) }),
      );

      expect(missing).toBeVisible();
    });

    it('adds the chosen module without creating a copy', async () => {
      const libraryModule = screen.getByRole('radio', {
        name: MOCK_LIBRARY_TITLE,
      });
      await user.click(libraryModule);
      const add = addButton(t('add', { name: MOCK_LIBRARY_TITLE }));

      await user.click(add);

      expect(handleAdd).toHaveBeenCalledWith({
        id: MOCK_LIBRARY_MODULE.id,
        type: MOCK_LIBRARY_MODULE.type,
      });
      expect(actions.createModule).not.toHaveBeenCalled();
    });

    it('says when no module matches the search', async () => {
      const search = screen.getByRole('searchbox', { name: t('searchLabel') });
      const unmatched = pickerFaker.string.alpha(12);

      await user.type(search, `${unmatched}${USER_EVENT_KEY.ENTER}`);

      const noMatches = screen.getByText(t('noMatches', { search: unmatched }));
      expect(noMatches).toBeVisible();
    });
  });

  describe('with the library narrowed by search to an open and a locked row', () => {
    beforeEach(async () => {
      actions = mockModulePickerActions(MOCK_NARROWED_MODULES);
      renderPicker(new Set([MOCK_FAQ_MODULE_TYPE]));
      const libraryTab = await screen.findByRole('tab', {
        name: t('libraryTab', { count: MOCK_NARROWED_MODULES.length }),
      });
      await user.click(libraryTab);
      const search = screen.getByRole('searchbox', { name: t('searchLabel') });
      await user.type(search, `${MOCK_SHARED_WORD}${USER_EVENT_KEY.ENTER}`);
      const lockedRow = screen.getByRole('radio', { name: MOCK_LOCKED_TITLE });
      await user.click(lockedRow);
    });

    it('arrows off the locked row onto the open row and chooses it', async () => {
      await user.keyboard(USER_EVENT_KEY.ARROW_DOWN);

      const openRow = screen.getByRole('radio', { name: MOCK_OPEN_TITLE });
      expect(openRow).toHaveFocus();
      const add = addButton(t('add', { name: MOCK_OPEN_TITLE }));
      expect(add).not.toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    });
  });

  describe('with a once-per-page type already on the page', () => {
    beforeEach(async () => {
      renderPicker(new Set([MOCK_FAQ_MODULE_TYPE]));
      await findLoadedLibraryTab();
    });

    it('locks its new module tile and says why', async () => {
      const faq = tile(FAQ_NAME);

      await user.click(faq);

      const add = addButton(t('addSection'));
      expect(faq).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
      expect(faq).toHaveAccessibleDescription(t('alreadyOnPage'));
      expect(add).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    });

    it('locks its library modules and says why', async () => {
      const libraryTab = await findLoadedLibraryTab();
      await user.click(libraryTab);
      const libraryModule = screen.getByRole('radio', {
        name: MOCK_LIBRARY_TITLE,
      });

      await user.click(libraryModule);

      const add = addButton(t('addSection'));
      const reason = within(libraryModule).getByText(t('alreadyOnPage'));
      expect(reason).toBeVisible();
      expect(libraryModule).toHaveAttribute(
        ARIA_ATTRIBUTE.DISABLED,
        String(true),
      );
      expect(add).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED, String(true));
    });
  });

  it('says when the library has no modules to add', async () => {
    actions = mockModulePickerActions();
    renderPicker();
    const libraryTab = await screen.findByRole('tab', {
      name: t('libraryTab', { count: 0 }),
    });

    await user.click(libraryTab);

    const empty = screen.getByText(t('libraryEmpty'));
    expect(empty).toBeVisible();
  });

  it('offers to try again when the library fails to load', async () => {
    vi.mocked(actions.listLibraryModules).mockRejectedValue(MOCK_ERROR);
    renderPicker();
    const libraryTab = screen.getByRole('tab', { name: tTabs('libraryTab') });

    await user.click(libraryTab);

    const retry = await screen.findByRole('button', { name: t('retry') });
    expect(retry).toBeVisible();
  });

  it('names the library tab before the library loads', () => {
    vi.mocked(actions.listLibraryModules).mockReturnValue(
      new Promise(() => undefined),
    );
    renderPicker();

    const libraryTab = screen.getByRole('tab', { name: tTabs('libraryTab') });

    expect(libraryTab).toBeVisible();
  });
});
