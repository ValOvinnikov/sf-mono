import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  GUIDE_PUBLISH_HOLD,
  GUIDE_SEARCH_PARAM,
} from '@platform/constants/guide';
import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import { loadGuidePageAction } from '@platform/server/content/load-guide-page-action';
import { movePageAction } from '@platform/server/content/move-page-action';
import { publishGuideAction } from '@platform/server/content/publish-guide-action';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import { pickUpRow } from '@platform/testing/content-editor/arrange-page-tree-actions';
import {
  DUTCH_QUERY,
  keptLanguageTitle,
  languageSwitcherName,
  MOCK_KEPT_FRENCH,
  mockContentLanguageState,
} from '@platform/testing/content-editor/content-language-fixtures';
import { MOCK_CONTENT_REVISION } from '@platform/testing/content-editor/fixtures';
import {
  guideFaker,
  MOCK_CHAPTER,
  MOCK_CHAPTER_TITLE,
  MOCK_GUIDE,
  MOCK_GUIDE_ID,
  MOCK_GUIDE_VIEW_PROPS,
  MOCK_PAGE,
  MOCK_PASTED_TITLES,
  MOCK_PUBLISHED_REVISION,
  MOCK_SECOND_CHAPTER_TITLE,
  MOCK_SECOND_GUIDE_PAGE,
  MOCK_SECOND_PAGE,
  MOCK_SECOND_PAGE_TITLE,
} from '@platform/testing/content-editor/guide-builder-fixtures';
import {
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageId,
  mockPageTreeRow,
  mockPageTreeTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import {
  findFrame,
  guideSidebar,
  openAddRow,
  openRowMenu,
  previewCard,
  publishButton,
  readersCard,
  rowMenuButton,
  setupGuideBuilder,
  useGuideBuilderActions,
} from '@platform/testing/content-editor/render-guide-builder';
import { renderInContentLanguage } from '@platform/testing/content-editor/render-in-content-language';
import { screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { GuideBuilderView } from './guide-builder-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/load-guide-page-action');
vi.mock('@platform/server/content/match-guide-setting-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/publish-guide-action');
vi.mock('@platform/server/content/reorder-section-pages-action');
vi.mock('@platform/server/content/resolve-content-preview-action');
vi.mock('@platform/server/content/save-content-draft-action');

const t = makeEnTranslator('guide');
const tTree = makeEnTranslator('pageTree');
const tEditor = makeEnTranslator('contentEditor');
const tRows = makeEnTranslator('sortableRows');

const MOCK_ADD_LABELS = [
  t('addChapter'),
  t('addPageTo', { title: MOCK_CHAPTER_TITLE }),
  t('addPageTo', { title: MOCK_SECOND_CHAPTER_TITLE }),
];

const sidebarRow = (title: string) =>
  guideSidebar().getByRole('button', { name: new RegExp(`^${title}`) });

describe(`<${GuideBuilderView.name}/>`, () => {
  useGuideBuilderActions();

  describe('with no page chosen', () => {
    let user: UserEvent;

    beforeEach(async () => {
      user = userEvent.setup();
      await setupGuideBuilder();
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
      const rows = guideSidebar()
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
      const chosen = guideSidebar().getByRole('button', { current: true });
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
    await setupGuideBuilder({ chosenPageId }, title);

    const card = screen.getByRole('region', { name: title });

    expect(card).toBeVisible();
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
      await setupGuideBuilder({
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
        await setupGuideBuilder(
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
        await setupGuideBuilder();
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

      it('says the pages were not published when a redirect could not be saved', async () => {
        vi.mocked(publishGuideAction).mockResolvedValue({
          outcome: ACTION_OUTCOME.SERVER_ERROR,
          hasRedirectFailed: true,
        });

        await user.click(publishButton());
        const toast = await screen.findByText(
          tEditor('publish.redirectFailed'),
        );

        expect(toast).toBeVisible();
      });
    });
  });

  it('offers no adding, moving or publishing on an archived site', async () => {
    await setupGuideBuilder({
      target: mockPageTreeTarget({ isArchived: true }),
    });

    const grip = guideSidebar().queryByRole('button', {
      name: tRows('reorder', { title: MOCK_CHAPTER_TITLE }),
    });
    const addChapter = guideSidebar().queryByRole('button', {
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
      await setupGuideBuilder({
        guide: { ...MOCK_GUIDE, children: [MOCK_CHAPTER] },
      });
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
  useGuideBuilderActions();

  const setupInLanguage = async (
    overrides = {},
    guide: TPageTreeRow = MOCK_GUIDE,
  ) => {
    renderInContentLanguage(
      <GuideBuilderView {...MOCK_GUIDE_VIEW_PROPS} guide={guide} />,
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
