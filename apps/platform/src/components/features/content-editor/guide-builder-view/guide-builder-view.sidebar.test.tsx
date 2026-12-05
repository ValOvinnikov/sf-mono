import { SUB_PAGE_BATCH_MAX } from '@platform/constants/page-tree';
import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import { movePageAction } from '@platform/server/content/move-page-action';
import { reorderSectionPagesAction } from '@platform/server/content/reorder-section-pages-action';
import { pickUpRow } from '@platform/testing/content-editor/arrange-page-tree-actions';
import {
  guideFaker,
  MOCK_CHAPTER,
  MOCK_CHAPTER_TITLE,
  MOCK_GUIDE,
  MOCK_PAGE,
  MOCK_PASTED_TITLES,
  MOCK_SECOND_CHAPTER,
  MOCK_SECOND_CHAPTER_TITLE,
  MOCK_SECOND_PAGE,
  MOCK_SECOND_PAGE_TITLE,
} from '@platform/testing/content-editor/guide-builder-fixtures';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
} from '@platform/testing/content-editor/page-tree-fixtures';
import {
  guideSidebar,
  openAddRow,
  openRowMenu,
  rowMenuButton,
  setupGuideBuilder,
  useGuideBuilderActions,
} from '@platform/testing/content-editor/render-guide-builder';
import { act, screen, waitFor, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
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
const tRows = makeEnTranslator('sortableRows');
const tList = makeEnTranslator('contentList');
const tLanguage = makeEnTranslator('languageNames');

const openMoveToChapter = async (user: UserEvent, title: string) => {
  const moveToChapter = await openRowMenu(user, title);
  await user.click(moveToChapter);
  return screen.findByRole('menu', {
    name: t('moveToChapterLabel', { title }),
  });
};

describe(`<${GuideBuilderView.name}/>`, () => {
  useGuideBuilderActions();

  describe('when editing the sidebar', () => {
    let user: UserEvent;

    beforeEach(async () => {
      user = userEvent.setup();
      await setupGuideBuilder();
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

        const message = guideSidebar().getByText(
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

      const opener = guideSidebar().getByRole('button', { name });
      const input = guideSidebar().queryByRole('textbox', {
        name: t('newChapter'),
      });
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
        guideSidebar().getByRole('button', {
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

  describe('with a chapter not yet in the shown language', () => {
    const MOCK_ENGLISH_CHAPTER = {
      ...MOCK_SECOND_CHAPTER,
      languages: [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL],
      missingLanguages: [LOCALE_ISO_CODES.NL],
    };

    beforeEach(async () => {
      await setupGuideBuilder({
        guide: {
          ...MOCK_GUIDE,
          children: [MOCK_CHAPTER, MOCK_ENGLISH_CHAPTER],
        },
      });
    });

    it('marks it missing and links to its editor', () => {
      const link = guideSidebar().getByRole('link', {
        name: new RegExp(MOCK_SECOND_CHAPTER_TITLE),
      });
      const missing = guideSidebar().getByText(
        tList('languageMissing', {
          language: tLanguage(LOCALE_ISO_CODES.NL),
        }),
      );

      expect(link).toHaveAttribute('href', MOCK_ENGLISH_CHAPTER.href);
      expect(missing).toBeVisible();
    });

    it('offers no grip, no moves and no add row on it', () => {
      const grip = guideSidebar().queryByRole('button', {
        name: tRows('reorder', { title: MOCK_SECOND_CHAPTER_TITLE }),
      });
      const moveUp = guideSidebar().queryByRole('button', {
        name: tRows('moveUp', { title: MOCK_SECOND_CHAPTER_TITLE }),
      });
      const addPage = guideSidebar().queryByRole('button', {
        name: t('addPageTo', { title: MOCK_SECOND_CHAPTER_TITLE }),
      });

      expect(grip).not.toBeInTheDocument();
      expect(moveUp).not.toBeInTheDocument();
      expect(addPage).not.toBeInTheDocument();
    });
  });
});
