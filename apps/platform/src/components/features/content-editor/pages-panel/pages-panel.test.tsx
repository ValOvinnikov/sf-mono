import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import { ARIA_CURRENT } from '@platform/constants/aria-current';
import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { PAGES_PANEL_HIDDEN_COOKIE } from '@platform/constants/pages-panel';
import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import { publishGuideAction } from '@platform/server/content/publish-guide-action';
import { arrangePageTreeActions } from '@platform/testing/content-editor/arrange-page-tree-actions';
import { MOCK_CONTENT_REVISION } from '@platform/testing/content-editor/fixtures';
import {
  guideFaker,
  MOCK_CHAPTER,
  MOCK_CHAPTER_TITLE,
  MOCK_GUIDE,
  MOCK_PAGE,
  MOCK_PASTED_TITLES,
  MOCK_SECOND_PAGE,
  MOCK_SECOND_PAGE_TITLE,
} from '@platform/testing/content-editor/guide-builder-fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageTreeRow,
  mockPageTreeTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import {
  renderWithIntl,
  screen,
  within,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { waitOutSearchDebounce } from '@platform/testing/list-search/fixtures';
import { stubLgUpWindow } from '@platform/testing/match-media';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { ACTION_OUTCOME } from '@shinefold/config';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PagesPanel } from './pages-panel';
import { PagesPanelMemoryProvider } from './pages-panel-memory';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/publish-guide-action');
vi.mock('@platform/server/content/reorder-section-pages-action');

const t = makeEnTranslator('pagesPanel');
const tGuide = makeEnTranslator('guide');
const MOCK_EDITOR_TEXT = guideFaker.lorem.sentence();
const MOCK_FOUND_TITLE = guideFaker.lorem.words(3);
const MOCK_PUBLISHED_GUIDE = mockPageTreeRow({
  ...MOCK_GUIDE,
  children: [
    {
      ...MOCK_CHAPTER,
      children: [
        { ...MOCK_PAGE, status: CONTENT_DOCUMENT_STATUS.PUBLISHED },
        MOCK_SECOND_PAGE,
      ],
    },
  ],
});
const MOCK_LONG_GUIDE = mockPageTreeRow({
  isGuide: true,
  title: MOCK_GUIDE_PAGE_TITLE,
  children: guideFaker.helpers.multiple(
    (_, index) =>
      mockPageTreeRow({
        children: [
          mockPageTreeRow({ title: index ? undefined : MOCK_FOUND_TITLE }),
          mockPageTreeRow(),
        ],
      }),
    { count: 4 },
  ),
});

const panelOf = (top: TPageTreeRow, openId: string, isArchived = false) => (
  <PagesPanel
    key={openId}
    top={top}
    openId={openId}
    target={mockPageTreeTarget({ isArchived })}
  >
    <p>{MOCK_EDITOR_TEXT}</p>
  </PagesPanel>
);

const inMemory = (ui: React.ReactNode, isInitiallyHidden = false) =>
  inContentDocumentForm(
    <PagesPanelMemoryProvider isInitiallyHidden={isInitiallyHidden}>
      {ui}
    </PagesPanelMemoryProvider>,
    { document: mockLandingPageDocument({ _id: MOCK_SECOND_PAGE.id }) },
  );

const setup = (top = MOCK_GUIDE, openId = MOCK_SECOND_PAGE.id) => {
  const view = renderWithIntl(inMemory(panelOf(top, openId)));
  return {
    ...view,
    openPage: (nextId: string) => view.rerender(inMemory(panelOf(top, nextId))),
  };
};

const panel = () =>
  within(
    screen.getByRole('navigation', {
      name: t('label', { title: MOCK_GUIDE_PAGE_TITLE }),
    }),
  );

const pageLink = (title: string) =>
  panel().queryByRole('link', { name: new RegExp(`^${title}`) });

const chapterToggle = (isOpen: boolean) =>
  panel().getByRole('button', {
    name: tGuide(isOpen ? 'hidePagesOf' : 'showPagesOf', {
      title: MOCK_CHAPTER_TITLE,
    }),
  });

describe(`<${PagesPanel.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    arrangePageTreeActions();
    vi.mocked(publishGuideAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
      publishedCount: 2,
      unpublished: [],
    });
  });

  describe('open on a page in a chapter', () => {
    beforeEach(() => {
      setup();
    });

    it('lists the top page and its chapters beside the editor, marking the open page', () => {
      const openLink = pageLink(MOCK_SECOND_PAGE_TITLE);
      const editor = screen.getByText(MOCK_EDITOR_TEXT);

      expect(pageLink(MOCK_GUIDE_PAGE_TITLE)).toBeInTheDocument();
      expect(openLink).toHaveAttribute(
        ARIA_ATTRIBUTE.CURRENT,
        ARIA_CURRENT.PAGE,
      );
      expect(editor).toBeInTheDocument();
    });

    it('opens the panel as a sheet on a phone', async () => {
      const show = screen.getByRole('button', { name: t('show') });

      await user.click(show);
      const sheet = await screen.findByRole('dialog', {
        name: t('label', { title: MOCK_GUIDE_PAGE_TITLE }),
      });

      expect(sheet).toBeInTheDocument();
    });

    it('offers no search until the tree has 10 pages', () => {
      expect(panel().queryByRole('searchbox')).not.toBeInTheDocument();
    });

    it('adds a draft page under a chapter from its + and stays on the open page', async () => {
      const add = panel().getByRole('button', {
        name: tGuide('addPageUnder', { title: MOCK_CHAPTER_TITLE }),
      });
      await user.click(add);
      const input = panel().getByRole('textbox', {
        name: tGuide('newPageIn', { title: MOCK_CHAPTER_TITLE }),
      });

      await user.type(input, `${MOCK_PASTED_TITLES[0]}${USER_EVENT_KEY.ENTER}`);

      expect(createSubPageAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_CHAPTER.id,
        [MOCK_PASTED_TITLES[0]],
      );
      expect(pageLink(MOCK_SECOND_PAGE_TITLE)).toHaveAttribute(
        ARIA_ATTRIBUTE.CURRENT,
        ARIA_CURRENT.PAGE,
      );
    });

    it('adds a draft page at the top level from Add a page', async () => {
      const add = panel().getByRole('button', { name: t('addPage') });
      await user.click(add);
      const input = panel().getByRole('textbox', { name: t('newPage') });

      await user.type(input, `${MOCK_PASTED_TITLES[0]}${USER_EVENT_KEY.ENTER}`);

      expect(createSubPageAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_GUIDE.id,
        [MOCK_PASTED_TITLES[0]],
      );
    });

    it('publishes every changed page of the tree together from Publish all', async () => {
      const publishAll = panel().getByRole('button', { name: t('publishAll') });

      await user.click(publishAll);

      expect(publishGuideAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_GUIDE.id,
        {
          revisions: {
            [MOCK_PAGE.id]: MOCK_PAGE.revision,
            [MOCK_SECOND_PAGE.id]: MOCK_CONTENT_REVISION,
          },
        },
      );
    });

    it('counts the changed pages beside Publish all', () => {
      expect(
        panel().getByText(t('changedCount', { count: 2 })),
      ).toBeInTheDocument();
    });
  });

  describe('open on the top page', () => {
    let openPage: (id: string) => void;

    beforeEach(() => {
      ({ openPage } = setup(MOCK_GUIDE, MOCK_GUIDE.id));
    });

    it('opens with only the open page’s chapter unfolded', () => {
      expect(chapterToggle(false)).toHaveAttribute(
        ARIA_ATTRIBUTE.EXPANDED,
        String(false),
      );
      expect(pageLink(MOCK_SUB_PAGE_TITLE)).not.toBeInTheDocument();
    });

    it('keeps its folds when another page of the tree opens', async () => {
      await user.click(chapterToggle(false));
      openPage(MOCK_PAGE.id);
      await user.click(chapterToggle(true));

      openPage(MOCK_GUIDE.id);

      expect(chapterToggle(false)).toBeInTheDocument();
    });
  });

  describe('on a wide screen', () => {
    beforeEach(() => {
      stubLgUpWindow();
    });

    it('hides the panel and remembers it on the next page', async () => {
      const { openPage } = setup();
      const hide = panel().getByRole('button', { name: t('hide') });

      await user.click(hide);
      openPage(MOCK_PAGE.id);

      const navigation = screen.queryByRole('navigation');

      expect(navigation).not.toBeInTheDocument();
      expect(document.cookie).toContain(`${PAGES_PANEL_HIDDEN_COOKIE}=true`);
    });

    it('moves focus to the show button once the panel hides', async () => {
      setup();
      const hide = panel().getByRole('button', { name: t('hide') });

      await user.click(hide);

      const show = screen.getByRole('button', { name: t('show') });

      expect(show).toHaveFocus();
    });

    it('shows the hidden panel again from its button and focuses its hide button', async () => {
      renderWithIntl(inMemory(panelOf(MOCK_GUIDE, MOCK_PAGE.id), true));
      const show = screen.getByRole('button', { name: t('show') });

      await user.click(show);

      const hide = panel().getByRole('button', { name: t('hide') });

      expect(hide).toBeVisible();
      expect(hide).toHaveFocus();
    });
  });

  describe('with Find a page', () => {
    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('narrows the tree to the pages whose titles match as the owner types', async () => {
      setup(MOCK_LONG_GUIDE, MOCK_LONG_GUIDE.id);
      const find = panel().getByRole('searchbox', {
        name: t('findLabel', { title: MOCK_GUIDE_PAGE_TITLE }),
      });

      await user.type(find, MOCK_FOUND_TITLE);
      await waitOutSearchDebounce();

      expect(pageLink(MOCK_FOUND_TITLE)).toBeInTheDocument();
      expect(panel().getAllByRole('link')).toHaveLength(3);
    });
  });

  it('offers no Publish all while only the open page has changes', () => {
    setup(MOCK_PUBLISHED_GUIDE);

    expect(
      panel().queryByRole('button', { name: t('publishAll') }),
    ).not.toBeInTheDocument();
  });

  it('offers nothing to change on an archived site', () => {
    renderWithIntl(inMemory(panelOf(MOCK_GUIDE, MOCK_PAGE.id, true)));

    expect(
      panel().queryByRole('button', { name: t('addPage') }),
    ).not.toBeInTheDocument();
  });
});
