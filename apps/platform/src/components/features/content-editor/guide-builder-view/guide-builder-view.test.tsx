import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { GUIDE_SEARCH_PARAM } from '@platform/constants/guide';
import { SUB_PAGE_BATCH_MAX } from '@platform/constants/page-tree';
import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import { movePageAction } from '@platform/server/content/move-page-action';
import { reorderSectionPagesAction } from '@platform/server/content/reorder-section-pages-action';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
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
import {
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageId,
  mockPageTreeRow,
  mockPageTreeTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { customRender, screen, within } from '@platform/testing/custom-render';
import {
  MOCK_STAGE_SIZE,
  mockReadyDraftPreview,
} from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { stubResizeObserver } from '@platform/testing/resize-observer';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { COLOR_MODE } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import {
  GuideBuilderView,
  type TGuideBuilderViewProps,
} from './guide-builder-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/reorder-section-pages-action');
vi.mock('@platform/server/content/resolve-content-preview-action', () => ({
  resolveContentPreviewAction: vi.fn(),
}));

const guideFaker = createMockFaker(8586);

const t = makeEnTranslator('guide');
const tTree = makeEnTranslator('pageTree');
const tEditor = makeEnTranslator('contentEditor');
const tPreview = makeEnTranslator('contentPreview');
const tRows = makeEnTranslator('sortableRows');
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

const MOCK_VIEW_PROPS: TGuideBuilderViewProps = {
  target: mockPageTreeTarget(),
  guide: MOCK_GUIDE,
  chosenPageId: undefined,
  siteColorMode: COLOR_MODE.READER,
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

const MOCK_PASTED_TITLES = guideFaker.helpers.multiple(
  () => guideFaker.lorem.words(2),
  { count: 5 },
);

const MOCK_ADD_LABELS = [
  t('addChapter'),
  t('addPageTo', { title: MOCK_CHAPTER_TITLE }),
  t('addPageTo', { title: MOCK_SECOND_CHAPTER_TITLE }),
];

const openAddRow = async (user: UserEvent, name: string) => {
  await user.click(sidebar().getByRole('button', { name }));
  return sidebar().getByRole('textbox');
};

const sidebarRow = (title: string) =>
  sidebar().getByRole('button', { name: new RegExp(`^${title}`) });

const previewCard = (title: string) =>
  within(screen.getByRole('region', { name: title }));

let restoreResizeObserver: () => void;

beforeEach(() => {
  restoreResizeObserver = stubResizeObserver(() => MOCK_STAGE_SIZE);
  arrangePageTreeActions();
  vi.mocked(resolveContentPreviewAction).mockResolvedValue(
    mockReadyDraftPreview(),
  );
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
        vi.mocked(createSubPageAction).mockReturnValueOnce(
          new Promise(() => undefined),
        );

        await user.type(
          input,
          `${MOCK_PASTED_TITLES[0]}${USER_EVENT_KEY.ENTER}`,
        );
        await user.paste(MOCK_PASTED_TITLES.join('\n'));

        expect(createSubPageAction).toHaveBeenCalledOnce();
        expect(input).toHaveValue(MOCK_PASTED_TITLES.join(''));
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
      const input = await openAddRow(user, t('addChapter'));

      await user.type(input, `${MOCK_PASTED_TITLES[1]}${USER_EVENT_KEY.ENTER}`);

      expect(createSubPageAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_GUIDE.id,
        [MOCK_PASTED_TITLES[1]],
      );
    });

    it('closes the input with Escape and returns to its button', async () => {
      const name = t('addChapter');
      await openAddRow(user, name);

      await user.keyboard(USER_EVENT_KEY.ESCAPE);

      const opener = sidebar().getByRole('button', { name });
      expect(sidebar().queryByRole('textbox')).not.toBeInTheDocument();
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

    it('keeps a chapter inside the guide', async () => {
      await pickUpRow(user, MOCK_CHAPTER_TITLE);
      await user.keyboard(USER_EVENT_KEY.ARROW_LEFT);

      expect(movePageAction).not.toHaveBeenCalled();
    });
  });

  it('offers no adding or moving on an archived site', async () => {
    await setup({ target: mockPageTreeTarget({ isArchived: true }) });

    const grip = sidebar().queryByRole('button', {
      name: tRows('reorder', { title: MOCK_CHAPTER_TITLE }),
    });
    const addChapter = sidebar().queryByRole('button', {
      name: t('addChapter'),
    });

    expect(grip).not.toBeInTheDocument();
    expect(addChapter).not.toBeInTheDocument();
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
