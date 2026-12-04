import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import {
  GUIDE_PUBLISH_HOLD,
  GUIDE_SEARCH_PARAM,
} from '@platform/constants/guide';
import { SUB_PAGE_BATCH_MAX } from '@platform/constants/page-tree';
import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import { loadGuidePageAction } from '@platform/server/content/load-guide-page-action';
import { matchGuideSettingAction } from '@platform/server/content/match-guide-setting-action';
import { movePageAction } from '@platform/server/content/move-page-action';
import { publishGuideAction } from '@platform/server/content/publish-guide-action';
import { reorderSectionPagesAction } from '@platform/server/content/reorder-section-pages-action';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import {
  arrangePageTreeActions,
  pickUpRow,
} from '@platform/testing/content-editor/arrange-page-tree-actions';
import {
  DUTCH_QUERY,
  keptLanguageTitle,
  languageSwitcherName,
  MOCK_KEPT_FRENCH,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import { MOCK_CONTENT_REVISION } from '@platform/testing/content-editor/fixtures';
import { mockGuidePage } from '@platform/testing/content-editor/guide-fixtures';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageId,
  mockPageTreeRow,
  mockPageTreeTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import {
  act,
  customRender,
  screen,
  waitFor,
  within,
} from '@platform/testing/custom-render';
import {
  MOCK_STAGE_SIZE,
  mockReadyDraftPreview,
} from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { ACTION_OUTCOME, COLOR_MODE } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import {
  SECTION_NAVIGATION_FIELD,
  SECTION_NAVIGATION_TITLE_FIELD,
  SHOW_PREVIOUS_NEXT_LINKS_FIELD,
  SHOW_SECTION_NAVIGATION_FIELD,
  SHOW_SUB_PAGES_IN_NAVIGATION_FIELD,
} from '@shinefold/config/content-model/fields';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import {
  GuideBuilderView,
  type TGuideBuilderViewProps,
} from './guide-builder-view';
import { GuidePublishProvider } from './guide-publish-context';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/publish-guide-action', () => ({
  publishGuideAction: vi.fn(),
}));
vi.mock('@platform/server/content/reorder-section-pages-action');
vi.mock('@platform/server/content/resolve-content-preview-action', () => ({
  resolveContentPreviewAction: vi.fn(),
}));
vi.mock('@platform/server/content/save-content-draft-action', () => ({
  saveContentDraftAction: vi.fn(),
}));
vi.mock('@platform/server/content/load-guide-page-action', () => ({
  loadGuidePageAction: vi.fn(),
}));
vi.mock('@platform/server/content/match-guide-setting-action', () => ({
  matchGuideSettingAction: vi.fn(),
}));

const guideFaker = createMockFaker(8586);

const t = makeEnTranslator('guide');
const tTree = makeEnTranslator('pageTree');
const tEditor = makeEnTranslator('contentEditor');
const tPreview = makeEnTranslator('contentPreview');
const tLanguage = makeEnTranslator('languageNames');
const tRows = makeEnTranslator('sortableRows');
const tList = makeEnTranslator('contentList');
const MOCK_CHAPTER_TITLE = guideFaker.lorem.words(2);
const MOCK_SECOND_CHAPTER_TITLE = guideFaker.lorem.words(3);
const MOCK_SECOND_PAGE_TITLE = guideFaker.lorem.words(4);
const MOCK_GUIDE_ID = mockPageId();
const MOCK_CHAPTER_ID = mockPageId();
const MOCK_PAGE = mockPageTreeRow({
  title: MOCK_SUB_PAGE_TITLE,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
  parentId: MOCK_CHAPTER_ID,
});
const MOCK_SECOND_PAGE = mockPageTreeRow({
  title: MOCK_SECOND_PAGE_TITLE,
  parentId: MOCK_CHAPTER_ID,
});
const MOCK_CHAPTER = mockPageTreeRow({
  id: MOCK_CHAPTER_ID,
  parentId: MOCK_GUIDE_ID,
  title: MOCK_CHAPTER_TITLE,
  children: [MOCK_PAGE, MOCK_SECOND_PAGE],
});
const MOCK_SECOND_CHAPTER = mockPageTreeRow({
  parentId: MOCK_GUIDE_ID,
  title: MOCK_SECOND_CHAPTER_TITLE,
});
const MOCK_GUIDE = mockPageTreeRow({
  id: MOCK_GUIDE_ID,
  title: MOCK_GUIDE_PAGE_TITLE,
  isGuide: true,
  address: `/${guideFaker.lorem.slug(1)}`,
  children: [MOCK_CHAPTER, MOCK_SECOND_CHAPTER],
});

const MOCK_SIDEBAR_TITLE = guideFaker.lorem.words(2);
const MOCK_TOP_DOCUMENT = mockLandingPageDocument({
  _id: MOCK_GUIDE.id,
  [SECTION_NAVIGATION_FIELD]: true,
});
const MOCK_PAGE_DOCUMENT = mockLandingPageDocument({ _id: MOCK_PAGE.id });
const MOCK_SECOND_GUIDE_PAGE = mockGuidePage(
  mockLandingPageDocument({ _id: MOCK_SECOND_PAGE.id }),
);
const MOCK_PUBLISHED_REVISION = MOCK_CONTENT_REVISION + 5;

const MOCK_ENGLISH_ONLY = {
  defaultLanguage: LOCALE_ISO_CODES.EN,
  shown: undefined,
};
const MOCK_SHOWN_IN_DUTCH = {
  defaultLanguage: LOCALE_ISO_CODES.EN,
  shown: LOCALE_ISO_CODES.NL,
};
const MOCK_SHOWN_IN_ENGLISH = {
  defaultLanguage: LOCALE_ISO_CODES.EN,
  shown: LOCALE_ISO_CODES.EN,
};

const MOCK_VIEW_PROPS: TGuideBuilderViewProps = {
  target: mockPageTreeTarget(),
  guide: MOCK_GUIDE,
  top: mockGuidePage(MOCK_TOP_DOCUMENT),
  chosenPageId: undefined,
  siteColorMode: COLOR_MODE.READER,
  languages: MOCK_ENGLISH_ONLY,
};

const GuideInPublishProvider = (props: TGuideBuilderViewProps) => (
  <GuidePublishProvider>
    <GuideBuilderView {...props} />
  </GuidePublishProvider>
);

const render = customRender(GuideInPublishProvider, MOCK_VIEW_PROPS);

const publishButton = (count = 1) =>
  screen.getByRole('button', { name: t('publishChanges', { count }) });

const findFrame = (title: string) =>
  screen.findByTitle(tPreview('frameTitle', { title }));

const setup = async (
  overrides: Parameters<typeof render>[0] = {},
  shownTitle = MOCK_GUIDE_PAGE_TITLE,
) => {
  render(overrides);
  await findFrame(shownTitle);
};

const sidebar = () =>
  within(screen.getByRole('region', { name: t('sidebar') }));

const MOCK_PASTED_TITLES = guideFaker.helpers.multiple(
  () => guideFaker.lorem.words(2),
  { count: 5 },
);

const MOCK_ADD_LABELS = [
  t('addChapter'),
  t('addPageTo', { title: MOCK_CHAPTER_TITLE }),
  t('addPageTo', { title: MOCK_SECOND_CHAPTER_TITLE }),
];

const openAddRow = async (user: UserEvent, name: string, inputName: string) => {
  await user.click(sidebar().getByRole('button', { name }));
  return sidebar().getByRole('textbox', { name: inputName });
};

const sidebarRow = (title: string) =>
  sidebar().getByRole('button', { name: new RegExp(`^${title}`) });

const rowMenuButton = (title: string) =>
  sidebar().queryByRole('button', {
    name: tList('rowActionsLabel', { title }),
  });

const openRowMenu = async (user: UserEvent, title: string) => {
  const opener = sidebar().getByRole('button', {
    name: tList('rowActionsLabel', { title }),
  });
  await user.click(opener);
  return screen.findByRole('menuitem', { name: t('moveToChapter') });
};

const openMoveToChapter = async (user: UserEvent, title: string) => {
  const moveToChapter = await openRowMenu(user, title);
  await user.click(moveToChapter);
  return screen.findByRole('menu', {
    name: t('moveToChapterLabel', { title }),
  });
};

const readersCard = () =>
  within(screen.getByRole('region', { name: t('readersTitle') }));

const previewCard = (title: string) =>
  within(screen.getByRole('region', { name: title }));

let restoreResizeObserver: () => void;

beforeEach(() => {
  restoreResizeObserver = stubResizeObserver(() => MOCK_STAGE_SIZE);
  arrangePageTreeActions();
  vi.mocked(resolveContentPreviewAction).mockResolvedValue(
    mockReadyDraftPreview(),
  );
  vi.mocked(saveContentDraftAction).mockImplementation(
    async (_tenantId, _section, _documentId, { revision }) => ({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: (revision ?? MOCK_CONTENT_REVISION) + 1,
      matchesPublished: false,
    }),
  );
  vi.mocked(loadGuidePageAction).mockResolvedValue({
    outcome: ACTION_OUTCOME.SUCCESS,
    ...mockGuidePage(MOCK_PAGE_DOCUMENT),
  });
  vi.mocked(matchGuideSettingAction).mockResolvedValue({
    outcome: ACTION_OUTCOME.SUCCESS,
  });
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  restoreResizeObserver();
});

describe(`<${GuideBuilderView.name}/>`, () => {
  describe('with no page chosen', () => {
    let user: UserEvent;

    beforeEach(async () => {
      user = userEvent.setup();
      await setup();
    });

    it('heads the screen with the guide, its badge, status and address', () => {
      const heading = screen.getByRole('heading', {
        level: 1,
        name: MOCK_GUIDE_PAGE_TITLE,
      });
      const badge = screen.getByText(tTree('guide'));
      const address = screen.getByText(MOCK_GUIDE.address ?? '');
      const [changed] = screen.getAllByText(tEditor('status.CHANGED'));

      expect(heading).toBeVisible();
      expect(badge).toBeVisible();
      expect(address).toBeVisible();
      expect(changed).toBeVisible();
    });

    it('lists the guide, its chapters and their pages in site order', () => {
      const rows = sidebar()
        .getAllByRole('button')
        .map(({ textContent }) => textContent)
        .filter(
          (text) =>
            text && !MOCK_ADD_LABELS.some((label) => text.startsWith(label)),
        );
      const pageRow = sidebarRow(MOCK_SUB_PAGE_TITLE);

      expect(rows).toEqual(
        [
          MOCK_GUIDE_PAGE_TITLE,
          MOCK_CHAPTER_TITLE,
          MOCK_SUB_PAGE_TITLE,
          MOCK_SECOND_PAGE_TITLE,
          MOCK_SECOND_CHAPTER_TITLE,
        ].map((title) => expect.stringContaining(title)),
      );
      expect(pageRow).toHaveTextContent(tEditor('status.DRAFT'));
    });

    it('marks and previews the top page', () => {
      const chosen = sidebar().getByRole('button', { current: true });
      const editPage = previewCard(MOCK_GUIDE_PAGE_TITLE).getByRole('link', {
        name: t('editPage'),
      });

      expect(chosen).toHaveTextContent(MOCK_GUIDE_PAGE_TITLE);
      expect(editPage).toHaveAttribute('href', MOCK_GUIDE.href);
    });

    it('previews a chosen page and keeps the choice in the address', async () => {
      const pageRow = sidebarRow(MOCK_SUB_PAGE_TITLE);

      await user.click(pageRow);
      await findFrame(MOCK_SUB_PAGE_TITLE);
      const editPage = previewCard(MOCK_SUB_PAGE_TITLE).getByRole('link', {
        name: t('editPage'),
      });
      const chosenId = new URLSearchParams(window.location.search).get(
        GUIDE_SEARCH_PARAM.PAGE,
      );

      expect(editPage).toHaveAttribute('href', MOCK_PAGE.href);
      expect(chosenId).toBe(MOCK_PAGE.id);
      expect(resolveContentPreviewAction).toHaveBeenLastCalledWith({
        tenantId: MOCK_TENANT_ID,
        documentId: MOCK_PAGE.id,
      });
    });
  });

  it.each([
    [
      'opens on the page the address names',
      MOCK_CHAPTER.id,
      MOCK_CHAPTER_TITLE,
    ],
    [
      'falls back to the top page for one outside the guide',
      guideFaker.string.uuid(),
      MOCK_GUIDE_PAGE_TITLE,
    ],
  ])('%s', async (_, chosenPageId, title) => {
    await setup({ chosenPageId }, title);

    const card = screen.getByRole('region', { name: title });

    expect(card).toBeVisible();
  });

  describe('settings beside the preview', () => {
    let user: UserEvent;

    const waitForSave = () =>
      act(() => vi.advanceTimersByTimeAsync(CONTENT_DRAFT_SAVE_DELAY_MS));

    const switchNamed = (name: string) =>
      readersCard().getByRole('switch', { name });

    const expectSaved = (documentId: string, document: TContentDocument) =>
      expect(saveContentDraftAction).toHaveBeenLastCalledWith(
        MOCK_TENANT_ID,
        CONTENT_SECTION.PAGES,
        documentId,
        { document, revision: MOCK_CONTENT_REVISION },
      );

    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('saves the sidebar title to the top page and refreshes the preview', async () => {
      await setup();

      await user.type(
        sidebar().getByRole('textbox', { name: t('sidebarTitle') }),
        MOCK_SIDEBAR_TITLE,
      );
      await waitForSave();

      expectSaved(MOCK_GUIDE.id, {
        ...MOCK_TOP_DOCUMENT,
        [SECTION_NAVIGATION_TITLE_FIELD]: MOCK_SIDEBAR_TITLE,
      });
      await vi.waitFor(() => {
        expect(resolveContentPreviewAction).toHaveBeenCalledTimes(2);
      });
    });

    it.each([
      [t('previousNext'), SHOW_PREVIOUS_NEXT_LINKS_FIELD, false],
      [t('subPages'), SHOW_SUB_PAGES_IN_NAVIGATION_FIELD, true],
      [
        t('fullWidth', { title: MOCK_GUIDE_PAGE_TITLE }),
        SHOW_SECTION_NAVIGATION_FIELD,
        false,
      ],
    ])('saves "%s" to the top page', async (name, field, saved) => {
      await setup();

      await user.click(switchNamed(name));
      await waitForSave();

      expectSaved(MOCK_GUIDE.id, { ...MOCK_TOP_DOCUMENT, [field]: saved });
      expect(matchGuideSettingAction).not.toHaveBeenCalled();
    });

    it('saves "Full width" to the chosen page only', async () => {
      await setup({ chosenPageId: MOCK_PAGE.id }, MOCK_SUB_PAGE_TITLE);
      const fullWidth = await readersCard().findByRole('switch', {
        name: t('fullWidth', { title: MOCK_SUB_PAGE_TITLE }),
      });

      await user.click(fullWidth);
      await waitForSave();

      expect(loadGuidePageAction).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        MOCK_PAGE.id,
      );
      expectSaved(MOCK_PAGE.id, {
        ...MOCK_PAGE_DOCUMENT,
        [SHOW_SECTION_NAVIGATION_FIELD]: false,
      });
      await vi.waitFor(() => {
        expect(resolveContentPreviewAction).toHaveBeenCalledTimes(2);
      });
    });

    it.each([
      ['still loading', () => new Promise<never>(() => {})],
      ['failed to load', () => Promise.reject(new Error())],
    ])('previews a chosen page whose draft has %s', async (_, load) => {
      vi.mocked(loadGuidePageAction).mockImplementation(load);

      await setup({ chosenPageId: MOCK_PAGE.id }, MOCK_SUB_PAGE_TITLE);
      await act(() => vi.advanceTimersByTimeAsync(0));
      const fullWidth = readersCard().queryByRole('switch', {
        name: t('fullWidth', { title: MOCK_SUB_PAGE_TITLE }),
      });

      expect(switchNamed(t('previousNext'))).toBeVisible();
      expect(fullWidth).not.toBeInTheDocument();
      expect(resolveContentPreviewAction).toHaveBeenCalledOnce();
    });

    it('matches one switch flipped twice in order', async () => {
      let finishFirst = () => {};
      vi.mocked(matchGuideSettingAction).mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finishFirst = () => resolve({ outcome: ACTION_OUTCOME.SUCCESS });
          }),
      );
      await setup({ languages: MOCK_SHOWN_IN_ENGLISH });
      const previousNext = switchNamed(t('previousNext'));

      await user.click(previousNext);
      await user.click(previousNext);
      const callsWhileFirstRuns = vi.mocked(matchGuideSettingAction).mock.calls
        .length;
      finishFirst();

      await vi.waitFor(() => {
        expect(matchGuideSettingAction).toHaveBeenCalledTimes(2);
      });
      expect(callsWhileFirstRuns).toBe(1);
      expect(
        vi
          .mocked(matchGuideSettingAction)
          .mock.calls.map(([, , , value]) => value),
      ).toEqual([false, true]);
    });

    it("names the sidebar title's language and matches other languages", async () => {
      await setup({ languages: MOCK_SHOWN_IN_ENGLISH });
      const title = sidebar().getByRole('textbox', {
        name: t('sidebarTitleInLanguage', {
          language: tLanguage(LOCALE_ISO_CODES.EN),
        }),
      });

      await user.click(switchNamed(t('previousNext')));

      expect(title).toBeVisible();
      expect(matchGuideSettingAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_GUIDE.id,
        SHOW_PREVIOUS_NEXT_LINKS_FIELD,
        false,
      );
    });

    describe('on a language other than the default', () => {
      beforeEach(async () => {
        await setup({
          languages: MOCK_SHOWN_IN_DUTCH,
          top: mockGuidePage(
            MOCK_TOP_DOCUMENT,
            mockLandingPageDocument({
              [SHOW_PREVIOUS_NEXT_LINKS_FIELD]: false,
            }),
          ),
        });
      });

      it('locks the switches at the default language values, saying where', async () => {
        const previousNext = switchNamed(t('previousNext'));
        const reasons = readersCard().getAllByText(
          t('setOnLanguage', { language: tLanguage(LOCALE_ISO_CODES.EN) }),
        );

        await user.click(previousNext);
        await waitForSave();

        expect(previousNext).not.toBeChecked();
        expect(reasons).toHaveLength(3);
        expect(saveContentDraftAction).not.toHaveBeenCalled();
      });

      it('keeps its own sidebar title', async () => {
        await user.type(
          sidebar().getByRole('textbox', {
            name: t('sidebarTitleInLanguage', {
              language: tLanguage(LOCALE_ISO_CODES.NL),
            }),
          }),
          MOCK_SIDEBAR_TITLE,
        );
        await waitForSave();

        expectSaved(MOCK_GUIDE.id, {
          ...MOCK_TOP_DOCUMENT,
          [SECTION_NAVIGATION_TITLE_FIELD]: MOCK_SIDEBAR_TITLE,
        });
      });
    });
  });
  describe('when editing the sidebar', () => {
    let user: UserEvent;

    beforeEach(async () => {
      user = userEvent.setup();
      await setup();
    });

    describe('with a chapter’s add input open', () => {
      let input: HTMLElement;

      beforeEach(async () => {
        input = await openAddRow(
          user,
          t('addPageTo', { title: MOCK_CHAPTER_TITLE }),
          t('newPageIn', { title: MOCK_CHAPTER_TITLE }),
        );
      });

      it('adds a typed page and keeps the input for the next', async () => {
        await user.type(
          input,
          `${MOCK_PASTED_TITLES[0]}${USER_EVENT_KEY.ENTER}`,
        );

        expect(createSubPageAction).toHaveBeenCalledExactlyOnceWith(
          MOCK_TENANT_ID,
          MOCK_CHAPTER.id,
          [MOCK_PASTED_TITLES[0]],
        );
        expect(input).toHaveValue('');
        expect(input).toHaveFocus();
      });

      it('adds one page per pasted line, in order', async () => {
        await user.paste(MOCK_PASTED_TITLES.join('\n\n'));

        expect(createSubPageAction).toHaveBeenCalledExactlyOnceWith(
          MOCK_TENANT_ID,
          MOCK_CHAPTER.id,
          MOCK_PASTED_TITLES,
        );
        expect(input).toHaveValue('');
      });

      it('keeps a list pasted while the last add is saving in the input', async () => {
        const adding =
          Promise.withResolvers<
            Awaited<ReturnType<typeof createSubPageAction>>
          >();
        vi.mocked(createSubPageAction).mockReturnValueOnce(adding.promise);

        await user.type(
          input,
          `${MOCK_PASTED_TITLES[0]}${USER_EVENT_KEY.ENTER}`,
        );
        await user.paste(MOCK_PASTED_TITLES.join('\n'));

        expect(createSubPageAction).toHaveBeenCalledOnce();
        expect(input).toHaveValue(MOCK_PASTED_TITLES.join(''));
        await act(async () =>
          adding.resolve({
            outcome: ACTION_OUTCOME.SUCCESS,
            id: MOCK_NEW_DOCUMENT_ID,
          }),
        );
      });

      it('adds none and says why when more lines are pasted than allowed', async () => {
        await user.paste(
          guideFaker.helpers
            .multiple(() => guideFaker.lorem.word(), {
              count: SUB_PAGE_BATCH_MAX + 1,
            })
            .join('\n'),
        );

        const message = sidebar().getByText(
          t('tooManyPages', { count: SUB_PAGE_BATCH_MAX }),
        );
        expect(message).toBeVisible();
        expect(createSubPageAction).not.toHaveBeenCalled();
      });
    });

    it('adds a chapter directly under the guide', async () => {
      const input = await openAddRow(user, t('addChapter'), t('newChapter'));

      await user.type(input, `${MOCK_PASTED_TITLES[1]}${USER_EVENT_KEY.ENTER}`);

      expect(createSubPageAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_GUIDE.id,
        [MOCK_PASTED_TITLES[1]],
      );
    });

    it('closes the input with Escape and returns to its button', async () => {
      const name = t('addChapter');
      await openAddRow(user, name, t('newChapter'));

      await user.keyboard(USER_EVENT_KEY.ESCAPE);

      const opener = sidebar().getByRole('button', { name });
      const input = sidebar().queryByRole('textbox', { name: t('newChapter') });
      expect(input).not.toBeInTheDocument();
      expect(opener).toHaveFocus();
    });

    it('saves a keyboard reorder of a chapter’s pages', async () => {
      await pickUpRow(user, MOCK_SUB_PAGE_TITLE);
      await user.keyboard(USER_EVENT_KEY.ARROW_DOWN);
      await user.keyboard(USER_EVENT_KEY.ENTER);

      expect(reorderSectionPagesAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        {
          parentId: MOCK_CHAPTER.id,
          language: LOCALE_ISO_CODES.EN,
          pageIds: [MOCK_SECOND_PAGE.id, MOCK_PAGE.id],
        },
      );
    });

    it('saves chapters moved with Move down', async () => {
      await user.click(
        sidebar().getByRole('button', {
          name: tRows('moveDown', { title: MOCK_CHAPTER_TITLE }),
        }),
      );

      expect(reorderSectionPagesAction).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        expect.objectContaining({
          parentId: MOCK_GUIDE.id,
          pageIds: [MOCK_SECOND_CHAPTER.id, MOCK_CHAPTER.id],
        }),
      );
    });

    it('moves a chapter with no pages into the chapter above', async () => {
      await pickUpRow(user, MOCK_SECOND_CHAPTER_TITLE);
      await user.keyboard(USER_EVENT_KEY.ARROW_RIGHT);

      expect(movePageAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
        pageId: MOCK_SECOND_CHAPTER.id,
        parentId: MOCK_CHAPTER.id,
        revision: MOCK_SECOND_CHAPTER.revision,
      });
    });

    it('moves a page out of its chapter, but not under another page', async () => {
      await pickUpRow(user, MOCK_SECOND_PAGE_TITLE);
      await user.keyboard(USER_EVENT_KEY.ARROW_RIGHT);
      await user.keyboard(USER_EVENT_KEY.ARROW_LEFT);

      expect(movePageAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
        pageId: MOCK_SECOND_PAGE.id,
        parentId: MOCK_GUIDE.id,
        revision: MOCK_SECOND_PAGE.revision,
      });
    });

    describe('with Move to chapter open on a page', () => {
      let chapters: HTMLElement;

      beforeEach(async () => {
        chapters = await openMoveToChapter(user, MOCK_SUB_PAGE_TITLE);
      });

      it('moves the page into the chosen chapter', async () => {
        const chapter = screen.getByRole('menuitem', {
          name: MOCK_SECOND_CHAPTER_TITLE,
        });

        await user.click(chapter);

        expect(movePageAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
          pageId: MOCK_PAGE.id,
          parentId: MOCK_SECOND_CHAPTER.id,
          revision: MOCK_PAGE.revision,
        });
      });

      it('lists only the other chapters', () => {
        const items = within(chapters).getAllByRole('menuitem');

        expect(items).toHaveLength(1);
        expect(items[0]).toHaveAccessibleName(MOCK_SECOND_CHAPTER_TITLE);
      });
    });

    it('moves a page to another chapter with the keyboard alone, keeping focus on it', async () => {
      act(() => rowMenuButton(MOCK_SECOND_PAGE_TITLE)?.focus());
      await user.keyboard(USER_EVENT_KEY.ENTER);
      await screen.findByRole('menuitem', { name: t('moveToChapter') });
      await user.keyboard(USER_EVENT_KEY.ARROW_RIGHT);
      await screen.findByRole('menu', {
        name: t('moveToChapterLabel', { title: MOCK_SECOND_PAGE_TITLE }),
      });
      await user.keyboard(USER_EVENT_KEY.ENTER);

      expect(movePageAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
        pageId: MOCK_SECOND_PAGE.id,
        parentId: MOCK_SECOND_CHAPTER.id,
        revision: MOCK_SECOND_PAGE.revision,
      });
      await waitFor(() =>
        expect(rowMenuButton(MOCK_SECOND_PAGE_TITLE)).toHaveFocus(),
      );
    });

    it('offers no row menu on a chapter or the top page', () => {
      expect(rowMenuButton(MOCK_CHAPTER_TITLE)).not.toBeInTheDocument();
      expect(rowMenuButton(MOCK_GUIDE_PAGE_TITLE)).not.toBeInTheDocument();
    });

    it('keeps a chapter inside the guide', async () => {
      await pickUpRow(user, MOCK_CHAPTER_TITLE);
      await user.keyboard(USER_EVENT_KEY.ARROW_LEFT);

      expect(movePageAction).not.toHaveBeenCalled();
    });
  });

  describe('publishing the guide', () => {
    let user: UserEvent;

    beforeEach(() => {
      user = userEvent.setup();
      vi.mocked(publishGuideAction).mockResolvedValue({
        outcome: ACTION_OUTCOME.SUCCESS,
        publishedCount: 1,
        unpublished: [],
      });
    });

    it('is unavailable with nothing to publish, saying why', async () => {
      await setup({
        guide: {
          ...MOCK_GUIDE,
          children: [{ ...MOCK_CHAPTER, children: [MOCK_SECOND_PAGE] }],
        },
      });

      const button = publishButton(0);

      expect(button).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
      expect(button).toHaveAccessibleDescription(
        tEditor('publish.nothingToPublish'),
      );
    });

    describe('with a change to the chosen page', () => {
      const fullWidth = () =>
        readersCard().findByRole('switch', {
          name: t('fullWidth', { title: MOCK_SECOND_PAGE_TITLE }),
        });

      beforeEach(async () => {
        vi.mocked(loadGuidePageAction)
          .mockResolvedValue({
            outcome: ACTION_OUTCOME.SUCCESS,
            ...MOCK_SECOND_GUIDE_PAGE,
            loaded: {
              ...MOCK_SECOND_GUIDE_PAGE.loaded,
              revision: MOCK_PUBLISHED_REVISION,
            },
          })
          .mockResolvedValueOnce({
            outcome: ACTION_OUTCOME.SUCCESS,
            ...MOCK_SECOND_GUIDE_PAGE,
          });
        await setup(
          { chosenPageId: MOCK_SECOND_PAGE.id },
          MOCK_SECOND_PAGE_TITLE,
        );
        await user.click(await fullWidth());
        await user.click(publishButton(2));
      });

      it('counts and saves it before publishing it', async () => {
        await vi.waitFor(() => {
          expect(publishGuideAction).toHaveBeenCalledWith(
            MOCK_TENANT_ID,
            MOCK_GUIDE_ID,
            {
              revisions: {
                [MOCK_PAGE.id]: MOCK_PAGE.revision,
                [MOCK_SECOND_PAGE.id]: MOCK_CONTENT_REVISION + 1,
              },
            },
          );
        });
        expect(saveContentDraftAction).toHaveBeenCalledBefore(
          vi.mocked(publishGuideAction),
        );
      });

      it('reloads it, so the next change saves on the published revision', async () => {
        await screen.findByText(t('publishedPages', { count: 1 }));
        await vi.waitFor(async () => {
          expect(await fullWidth()).not.toBeChecked();
        });

        await user.click(await fullWidth());
        await user.click(publishButton(2));

        await vi.waitFor(() => {
          expect(publishGuideAction).toHaveBeenLastCalledWith(
            MOCK_TENANT_ID,
            MOCK_GUIDE_ID,
            {
              revisions: {
                [MOCK_PAGE.id]: MOCK_PAGE.revision,
                [MOCK_SECOND_PAGE.id]: MOCK_PUBLISHED_REVISION + 1,
              },
            },
          );
        });
      });
    });

    describe('with a changed page', () => {
      beforeEach(async () => {
        await setup();
      });

      it('names how many pages have unpublished changes', () => {
        expect(publishButton()).toBeVisible();
      });

      it('publishes the guide and says how many pages went live', async () => {
        await user.click(publishButton());
        const toast = await screen.findByText(
          t('publishedPages', { count: 1 }),
        );

        expect(publishGuideAction).toHaveBeenCalledExactlyOnceWith(
          MOCK_TENANT_ID,
          MOCK_GUIDE_ID,
          { revisions: { [MOCK_PAGE.id]: MOCK_PAGE.revision } },
        );
        expect(toast).toBeVisible();
      });

      it('lists each page left as a draft, linking to its editor', async () => {
        vi.mocked(publishGuideAction).mockResolvedValue({
          outcome: ACTION_OUTCOME.SUCCESS,
          publishedCount: 0,
          unpublished: [
            { id: MOCK_PAGE.id, hold: GUIDE_PUBLISH_HOLD.PROBLEMS, count: 2 },
            {
              id: MOCK_SECOND_PAGE.id,
              hold: GUIDE_PUBLISH_HOLD.SHARED_CHANGES,
              count: 3,
            },
          ],
        });

        await user.click(publishButton());
        const notice = await screen.findByText(
          t('unpublishedTitle', { count: 2 }),
        );
        const problems = screen.getByRole('link', {
          name: t('unpublishedPage', { title: MOCK_SUB_PAGE_TITLE, count: 2 }),
        });
        const shared = screen.getByRole('link', {
          name: t('unpublishedShared', {
            title: MOCK_SECOND_PAGE_TITLE,
            count: 3,
          }),
        });

        expect(notice).toBeVisible();
        expect(problems).toHaveAttribute('href', MOCK_PAGE.href);
        expect(shared).toHaveAttribute('href', MOCK_SECOND_PAGE.href);
      });

      it('says so when the publish fails', async () => {
        vi.mocked(publishGuideAction).mockResolvedValue({
          outcome: ACTION_OUTCOME.SERVER_ERROR,
        });

        await user.click(publishButton());
        const toast = await screen.findByText(tEditor('publish.failed'));

        expect(toast).toBeVisible();
      });
    });
  });

  it('offers no adding, moving or publishing on an archived site', async () => {
    await setup({ target: mockPageTreeTarget({ isArchived: true }) });

    const grip = sidebar().queryByRole('button', {
      name: tRows('reorder', { title: MOCK_CHAPTER_TITLE }),
    });
    const addChapter = sidebar().queryByRole('button', {
      name: t('addChapter'),
    });

    expect(grip).not.toBeInTheDocument();
    expect(addChapter).not.toBeInTheDocument();
    const publish = screen.queryByRole('button', {
      name: t('publishChanges', { count: 1 }),
    });

    expect(rowMenuButton(MOCK_SUB_PAGE_TITLE)).not.toBeInTheDocument();
    expect(publish).not.toBeInTheDocument();
  });

  describe('in a guide with one chapter', () => {
    let user: UserEvent;

    beforeEach(async () => {
      user = userEvent.setup();
      await setup({ guide: { ...MOCK_GUIDE, children: [MOCK_CHAPTER] } });
    });

    it('shows Move to chapter unavailable, saying why', async () => {
      const item = await openRowMenu(user, MOCK_SUB_PAGE_TITLE);

      expect(item).toHaveAttribute(ARIA_ATTRIBUTE.DISABLED);
      expect(item).toHaveAccessibleDescription(t('noOtherChapter'));
    });
  });
});

const MOCK_DUTCH_GUIDE_ID = mockPageId();
const MOCK_DUTCH_CHAPTER_ID = mockPageId();
const MOCK_DUTCH_PAGE = mockPageTreeRow({
  title: MOCK_SECOND_PAGE_TITLE,
  language: LOCALE_ISO_CODES.NL,
  parentId: MOCK_DUTCH_CHAPTER_ID,
});
const MOCK_DUTCH_CHAPTER = mockPageTreeRow({
  id: MOCK_DUTCH_CHAPTER_ID,
  title: MOCK_CHAPTER_TITLE,
  language: LOCALE_ISO_CODES.NL,
  parentId: MOCK_DUTCH_GUIDE_ID,
  children: [MOCK_DUTCH_PAGE],
});
const MOCK_DUTCH_GUIDE = mockPageTreeRow({
  ...MOCK_GUIDE,
  id: MOCK_DUTCH_GUIDE_ID,
  language: LOCALE_ISO_CODES.NL,
  children: [MOCK_DUTCH_CHAPTER],
});

describe(`<${GuideBuilderView.name}/> in a site with more than one language`, () => {
  const setupInLanguage = async (
    overrides = {},
    guide: TPageTreeRow = MOCK_GUIDE,
  ) => {
    renderInContentLanguage(
      <GuideBuilderView {...MOCK_VIEW_PROPS} guide={guide} />,
      mockContentLanguageState(overrides),
    );
    await findFrame(MOCK_GUIDE_PAGE_TITLE);
  };

  describe('with the Dutch guide shown', () => {
    let user: UserEvent;

    beforeEach(async () => {
      user = userEvent.setup();
      await setupInLanguage({ current: LOCALE_ISO_CODES.NL }, MOCK_DUTCH_GUIDE);
    });

    it('adds a page to a Dutch chapter', async () => {
      const input = await openAddRow(
        user,
        t('addPageTo', { title: MOCK_CHAPTER_TITLE }),
        t('newPageIn', { title: MOCK_CHAPTER_TITLE }),
      );
      await user.type(input, `${MOCK_PASTED_TITLES[0]}${USER_EVENT_KEY.ENTER}`);

      expect(createSubPageAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_DUTCH_CHAPTER_ID,
        [MOCK_PASTED_TITLES[0]],
      );
    });

    it('moves a Dutch page out of its chapter', async () => {
      await pickUpRow(user, MOCK_SECOND_PAGE_TITLE);
      await user.keyboard(USER_EVENT_KEY.ARROW_LEFT);

      expect(movePageAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
        pageId: MOCK_DUTCH_PAGE.id,
        parentId: MOCK_DUTCH_GUIDE_ID,
        revision: MOCK_DUTCH_PAGE.revision,
      });
    });
  });

  it('shows the chosen language in the header and keeps it on Edit page', async () => {
    await setupInLanguage({ current: LOCALE_ISO_CODES.NL });

    const switcher = screen.getByRole('button', {
      name: languageSwitcherName(LOCALE_ISO_CODES.NL),
    });
    const editPage = previewCard(MOCK_GUIDE_PAGE_TITLE).getByRole('link', {
      name: t('editPage'),
    });

    expect(switcher).toBeVisible();
    expect(editPage).toHaveAttribute(
      'href',
      `${MOCK_GUIDE.href}?${DUTCH_QUERY}`,
    );
  });

  it('warns while a kept language is chosen', async () => {
    await setupInLanguage(MOCK_KEPT_FRENCH);

    const notice = screen.getByText(keptLanguageTitle(LOCALE_ISO_CODES.FR));

    expect(notice).toBeVisible();
  });
});
