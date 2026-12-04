import { CONTENT_DRAFT_SAVE_DELAY_MS } from '@platform/constants/content-draft-save';
import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { GUIDE_SEARCH_PARAM } from '@platform/constants/guide';
import { loadGuidePageAction } from '@platform/server/content/load-guide-page-action';
import { matchGuideSettingAction } from '@platform/server/content/match-guide-setting-action';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import {
  DUTCH_QUERY,
  keptLanguageTitle,
  languageSwitcherName,
  MOCK_KEPT_FRENCH,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import { MOCK_CONTENT_REVISION } from '@platform/testing/content-editor/fixtures';
import { mockGuidePage } from '@platform/testing/content-editor/guide-fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageTreeRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import {
  act,
  customRender,
  screen,
  within,
} from '@platform/testing/custom-render';
import {
  MOCK_STAGE_SIZE,
  mockReadyDraftPreview,
} from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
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

vi.mock('@platform/i18n/navigation');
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
const MOCK_CHAPTER_TITLE = guideFaker.lorem.words(2);
const MOCK_SECOND_CHAPTER_TITLE = guideFaker.lorem.words(3);
const MOCK_PAGE = mockPageTreeRow({
  title: MOCK_SUB_PAGE_TITLE,
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
});
const MOCK_CHAPTER = mockPageTreeRow({
  title: MOCK_CHAPTER_TITLE,
  children: [MOCK_PAGE],
});
const MOCK_SECOND_CHAPTER = mockPageTreeRow({
  title: MOCK_SECOND_CHAPTER_TITLE,
});
const MOCK_GUIDE = mockPageTreeRow({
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
  tenantId: MOCK_TENANT_ID,
  guide: MOCK_GUIDE,
  top: mockGuidePage(MOCK_TOP_DOCUMENT),
  chosenPageId: undefined,
  siteColorMode: COLOR_MODE.READER,
  languages: MOCK_ENGLISH_ONLY,
  isReadOnly: false,
};

const render = customRender(GuideBuilderView, MOCK_VIEW_PROPS);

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

const previewCard = (title: string) =>
  within(screen.getByRole('region', { name: title }));

let restoreResizeObserver: () => void;

beforeEach(() => {
  restoreResizeObserver = stubResizeObserver(() => MOCK_STAGE_SIZE);
  vi.mocked(resolveContentPreviewAction).mockResolvedValue(
    mockReadyDraftPreview(),
  );
  vi.mocked(saveContentDraftAction).mockImplementation(
    async (_tenantId, _section, _documentId, { revision }) => ({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: (revision ?? MOCK_CONTENT_REVISION) + 1,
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
        .map(({ textContent }) => textContent);
      const pageRow = sidebar().getByRole('button', {
        name: new RegExp(MOCK_SUB_PAGE_TITLE),
      });

      expect(rows).toEqual([
        expect.stringContaining(MOCK_GUIDE_PAGE_TITLE),
        expect.stringContaining(MOCK_CHAPTER_TITLE),
        expect.stringContaining(MOCK_SUB_PAGE_TITLE),
        expect.stringContaining(MOCK_SECOND_CHAPTER_TITLE),
      ]);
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
      const pageRow = sidebar().getByRole('button', {
        name: new RegExp(MOCK_SUB_PAGE_TITLE),
      });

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

    const readersCard = () =>
      within(screen.getByRole('region', { name: t('readersTitle') }));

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
});

describe(`<${GuideBuilderView.name}/> in a site with more than one language`, () => {
  const setupInLanguage = async (overrides = {}) => {
    renderInContentLanguage(
      <GuideBuilderView {...MOCK_VIEW_PROPS} />,
      mockContentLanguageState(overrides),
    );
    await findFrame(MOCK_GUIDE_PAGE_TITLE);
  };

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
