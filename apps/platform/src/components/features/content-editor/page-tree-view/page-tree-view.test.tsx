import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import { PAGE_TREE_GROUP } from '@platform/constants/page-tree';
import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import { movePageAction } from '@platform/server/content/move-page-action';
import { reorderSectionPagesAction } from '@platform/server/content/reorder-section-pages-action';
import {
  arrangePageTreeActions,
  pickUpRow,
} from '@platform/testing/content-editor/arrange-page-tree-actions';
import { MOCK_TOPIC_TITLE } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_NEW_DOCUMENT_ID,
  MOCK_TRASH_COUNT,
  mockContentTrashLink,
} from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_ADDED_PAGE_TITLE,
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_PAGE_TREE_PATH,
  MOCK_SECOND_ADDED_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageHref,
  mockPageId,
  mockPageTreeInitial,
  mockPageTreeRow,
  mockPageTreeViewTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { guideHref } from '@platform/utils/content-editor-routes/content-editor-routes';
import { loadDocument } from '@platform/utils/load-document/load-document';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { STARTER_DOCUMENT_IDS } from '@shinefold/config/starter-content/starter-document-ids';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PageTreeView } from './page-tree-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/utils/load-document/load-document');
vi.mock('@platform/server/content/create-content-document-action');
vi.mock('@platform/server/content/duplicate-content-document-action');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/move-content-document-to-trash-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/reorder-section-pages-action');

const t = makeEnTranslator('pageTree');
const tGuide = makeEnTranslator('guide');
const tRows = makeEnTranslator('sortableRows');
const tEditor = makeEnTranslator('contentEditor');
const tList = makeEnTranslator('contentList');
const MOCK_TOPIC = mockPageTreeRow({
  type: 'page_topic',
  title: MOCK_TOPIC_TITLE,
});
const MOCK_TOPIC_INDEX = mockPageTreeRow({
  type: 'page_topicIndex',
  children: [MOCK_TOPIC],
});
const MOCK_COOKIES = mockPageTreeRow({ type: 'page_cookieStatement' });
const MOCK_ABOUT = mockPageTreeRow({ title: MOCK_ADDED_PAGE_TITLE });
const MOCK_GUIDE_CHAPTER = mockPageTreeRow({
  status: CONTENT_DOCUMENT_STATUS.DRAFT,
  children: [mockPageTreeRow()],
});
const MOCK_GUIDE = mockPageTreeRow({
  title: MOCK_GUIDE_PAGE_TITLE,
  isGuide: true,
  children: [MOCK_GUIDE_CHAPTER],
});
const MOCK_CONTACT = mockPageTreeRow({ title: MOCK_SECOND_ADDED_PAGE_TITLE });
const MOCK_TOPICS_TITLE = t('fixedTitles.page_topicIndex');
const CHANGED_STATUS_KEY = 'status.CHANGED';
const MOCK_NEW_PAGE = tEditor('sections.pages.newAction');

const setup = customRender(PageTreeView, {
  target: mockPageTreeViewTarget(),
  tree: {
    site: [MOCK_TOPIC_INDEX],
    added: [MOCK_ABOUT, MOCK_CONTACT],
    legal: [MOCK_COOKIES],
  },
  initial: mockPageTreeInitial(),
  translationLanguage: undefined,
  trash: mockContentTrashLink(),
});

const MOCK_SECTION_ID = mockPageId();
const MOCK_SUB_PAGE = mockPageTreeRow({
  title: MOCK_SUB_PAGE_TITLE,
  parentId: MOCK_SECTION_ID,
});
const MOCK_SECOND_SUB_PAGE = mockPageTreeRow({
  title: MOCK_SECOND_ADDED_PAGE_TITLE,
  parentId: MOCK_SECTION_ID,
});
const MOCK_SECTION = mockPageTreeRow({
  id: MOCK_SECTION_ID,
  title: MOCK_ADDED_PAGE_TITLE,
  children: [MOCK_SUB_PAGE, MOCK_SECOND_SUB_PAGE],
});
const MOCK_SUB_PAGE_TITLES = [
  MOCK_SUB_PAGE_TITLE,
  MOCK_SECOND_ADDED_PAGE_TITLE,
];

const button = (name: string) => screen.getByRole('button', { name });
const rowMenuButton = (title: string) =>
  button(tList('rowActionsLabel', { title }));

const subPageTitles = () =>
  screen
    .getAllByRole('link')
    .map(({ textContent }) => textContent)
    .filter((text) => MOCK_SUB_PAGE_TITLES.includes(text ?? ''));

describe(`<${PageTreeView.name}/>`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    arrangePageTreeActions();
  });

  describe('on a live site', () => {
    beforeEach(() => {
      setup();
    });

    it('shows the pages added, not the fixed pages, until another kind is chosen', async () => {
      const added = screen.getByRole('link', { name: MOCK_ADDED_PAGE_TITLE });
      const topics = screen.queryByRole('link', { name: MOCK_TOPICS_TITLE });

      const legalTab = screen.getByRole('tab', {
        name: new RegExp(`^${t('groups.LEGAL')}`),
      });

      await user.click(legalTab);

      const locked = screen.getByText(t('locked'));
      expect(added).not.toBeInTheDocument();
      expect(topics).not.toBeInTheDocument();
      expect(locked).toBeVisible();
    });

    it('offers no grip and no Move up or Move down on a top-level page', () => {
      const grip = screen.queryByRole('button', {
        name: tRows('reorder', { title: MOCK_ADDED_PAGE_TITLE }),
      });
      const moveDown = screen.queryByRole('button', {
        name: tRows('moveDown', { title: MOCK_ADDED_PAGE_TITLE }),
      });

      expect(grip).not.toBeInTheDocument();
      expect(moveDown).not.toBeInTheDocument();
    });

    it('opens a new sub-page from the row menu', async () => {
      await user.click(rowMenuButton(MOCK_ADDED_PAGE_TITLE));
      const addSubPage = await screen.findByRole('menuitem', {
        name: t('addSubPage'),
      });
      await user.click(addSubPage);

      expect(createSubPageAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_ABOUT.id,
      );
      expect(loadDocument).toHaveBeenCalledWith(
        mockPageHref(MOCK_NEW_DOCUMENT_ID),
      );
    });
  });

  describe('with sub-pages', () => {
    beforeEach(async () => {
      setup({
        tree: { site: [], added: [MOCK_SECTION], legal: [] },
      });
      await user.click(
        button(t('showChildren', { title: MOCK_ADDED_PAGE_TITLE })),
      );
    });

    describe('holding the first sub-page', () => {
      beforeEach(async () => {
        await pickUpRow(user, MOCK_SUB_PAGE_TITLE);
      });

      it('saves the new order after a keyboard reorder', async () => {
        await user.keyboard(USER_EVENT_KEY.ARROW_DOWN);
        await user.keyboard(USER_EVENT_KEY.ENTER);

        expect(reorderSectionPagesAction).toHaveBeenCalledExactlyOnceWith(
          MOCK_TENANT_ID,
          {
            parentId: MOCK_SECTION.id,
            language: LOCALE_ISO_CODES.EN,
            pageIds: [MOCK_SECOND_SUB_PAGE.id, MOCK_SUB_PAGE.id],
          },
        );
      });

      it('moves a sub-page out to the top level, where it has no grip', async () => {
        await user.keyboard(USER_EVENT_KEY.ARROW_LEFT);

        const grip = screen.queryByRole('button', {
          name: tRows('reorder', { title: MOCK_SUB_PAGE_TITLE }),
        });
        expect(movePageAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
          pageId: MOCK_SUB_PAGE.id,
          parentId: null,
          revision: MOCK_SUB_PAGE.revision,
        });
        expect(grip).not.toBeInTheDocument();
      });

      it('counts a sub-page moved out to the top level in the footer', async () => {
        const before = screen.getByText(
          tList('showing', { from: 1, to: 1, count: 1 }),
        );
        expect(before).toBeVisible();

        await user.keyboard(USER_EVENT_KEY.ARROW_LEFT);

        const after = screen.getByText(
          tList('showing', { from: 1, to: 2, count: 2 }),
        );
        expect(after).toBeVisible();
      });
    });

    it('moves a sub-page under the one above with the right arrow', async () => {
      await pickUpRow(user, MOCK_SECOND_ADDED_PAGE_TITLE);
      await user.keyboard(USER_EVENT_KEY.ARROW_RIGHT);

      expect(movePageAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
        pageId: MOCK_SECOND_SUB_PAGE.id,
        parentId: MOCK_SUB_PAGE.id,
        revision: MOCK_SECOND_SUB_PAGE.revision,
      });
    });

    it('disables the move buttons at the ends of a group', () => {
      const firstUp = button(tRows('moveUp', { title: MOCK_SUB_PAGE_TITLE }));
      const lastDown = button(
        tRows('moveDown', { title: MOCK_SECOND_ADDED_PAGE_TITLE }),
      );

      expect(firstUp).toBeDisabled();
      expect(lastDown).toBeDisabled();
    });

    it('saves the order when a sub-page is moved down with its button', async () => {
      await user.click(
        button(tRows('moveDown', { title: MOCK_SUB_PAGE_TITLE })),
      );

      expect(reorderSectionPagesAction).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        expect.objectContaining({
          pageIds: [MOCK_SECOND_SUB_PAGE.id, MOCK_SUB_PAGE.id],
        }),
      );
    });

    it('puts the order back and says so when the save fails', async () => {
      vi.mocked(reorderSectionPagesAction).mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
      });

      await user.click(
        button(tRows('moveDown', { title: MOCK_SUB_PAGE_TITLE })),
      );

      const toast = await screen.findByText(t('moveFailed'));
      expect(toast).toBeVisible();
      expect(subPageTitles()).toEqual(MOCK_SUB_PAGE_TITLES);
    });
  });

  it('offers no reordering or new page on an archived site', async () => {
    setup({
      target: mockPageTreeViewTarget({ isArchived: true }),
      tree: { site: [], added: [MOCK_SECTION], legal: [] },
    });
    await user.click(
      button(t('showChildren', { title: MOCK_ADDED_PAGE_TITLE })),
    );

    const grip = screen.queryByRole('button', {
      name: tRows('reorder', { title: MOCK_SUB_PAGE_TITLE }),
    });
    const moveDown = screen.queryByRole('button', {
      name: tRows('moveDown', { title: MOCK_SUB_PAGE_TITLE }),
    });
    const newPage = screen.queryByRole('button', { name: MOCK_NEW_PAGE });

    expect(grip).not.toBeInTheDocument();
    expect(moveDown).not.toBeInTheDocument();
    expect(newPage).not.toBeInTheDocument();
  });

  describe('with a guide', () => {
    const MOCK_GUIDE_HREF = guideHref(MOCK_PAGE_TREE_PATH, MOCK_GUIDE.id);

    const expectOpensGuide = async () => {
      const title = screen.getByRole('link', { name: MOCK_GUIDE_PAGE_TITLE });
      await user.click(rowMenuButton(MOCK_GUIDE_PAGE_TITLE));
      const open = await screen.findByRole('menuitem', {
        name: tGuide('openGuide'),
      });

      expect(title).toHaveAttribute('href', MOCK_GUIDE_HREF);
      expect(open).toHaveAttribute('href', MOCK_GUIDE_HREF);
    };

    beforeEach(() => {
      setup({
        tree: {
          site: [],
          added: [MOCK_GUIDE],
          legal: [],
        },
      });
    });

    it('is one Changed row with its badge and page count', () => {
      const badge = screen.getByText(t('guide'));
      const count = screen.getByText(tGuide('pageCount', { count: 2 }));
      const changed = screen.getByText(tEditor(CHANGED_STATUS_KEY));
      const toggle = screen.queryByRole('button', {
        name: t('showChildren', { title: MOCK_GUIDE_PAGE_TITLE }),
      });

      expect(badge).toBeVisible();
      expect(count).toBeVisible();
      expect(changed).toBeVisible();
      expect(toggle).not.toBeInTheDocument();
    });

    it('opens the guide from its title and from Open guide in its row menu', async () => {
      await expectOpensGuide();
    });

    it('counts the guide as changed on its kind card, as the filter does', () => {
      const card = screen.getByText(t('attention.CHANGED', { count: 1 }));
      const draftCard = screen.queryByText(t('attention.DRAFT', { count: 1 }));
      const changedFilter = button(tList(CHANGED_STATUS_KEY, { count: 1 }));

      expect(card).toBeVisible();
      expect(draftCard).not.toBeInTheDocument();
      expect(changedFilter).toBeVisible();
    });

    it('is listed under Changed as the guide alone', async () => {
      const changedFilter = button(tList(CHANGED_STATUS_KEY, { count: 1 }));

      await user.click(changedFilter);

      const title = screen.getByRole('link', { name: MOCK_GUIDE_PAGE_TITLE });
      expect(title).toHaveAttribute('href', MOCK_GUIDE_HREF);
    });

    it('opens the guide when found', async () => {
      const findField = screen.getByRole('searchbox', {
        name: t('findLabel'),
      });

      await user.type(findField, `${MOCK_GUIDE_PAGE_TITLE}{Enter}`);

      await expectOpensGuide();
    });
  });

  it('expands an index to show its child pages, and keeps it open on the next visit', async () => {
    const view = setup({
      initial: mockPageTreeInitial({ group: PAGE_TREE_GROUP.SITE }),
    });

    await user.click(button(t('showChildren', { title: MOCK_TOPICS_TITLE })));
    view.unmount();
    setup({ initial: mockPageTreeInitial({ group: PAGE_TREE_GROUP.SITE }) });

    const topicLink = screen.getByRole('link', { name: MOCK_TOPIC_TITLE });
    expect(topicLink).toHaveAttribute('href', mockPageHref(MOCK_TOPIC.id));
  });

  it('counts the pages shown and links to the trash under the list', () => {
    setup();
    const count = screen.getByText(
      tList('showing', { from: 1, to: 2, count: 2 }),
    );
    const trash = screen.getByRole('link', {
      name: tList('trashLink', { count: MOCK_TRASH_COUNT }),
    });

    expect(count).toBeVisible();
    expect(trash).toHaveAttribute('href', mockContentTrashLink().href);
  });

  it('marks starter pages, and only them, as samples', () => {
    setup({
      tree: {
        site: [],
        added: [
          mockPageTreeRow({ id: STARTER_DOCUMENT_IDS.BLOG_ABOUT }),
          MOCK_CONTACT,
        ],
        legal: [],
      },
    });
    const samples = screen.getAllByText(tList('sample'));

    expect(samples).toHaveLength(1);
  });

  it('leaves out the Languages column on a site with one language', () => {
    setup({
      target: mockPageTreeViewTarget({ hasLanguages: false }),
    });
    const languages = screen.queryAllByText(tList('columnLanguages'));

    expect(languages).toHaveLength(0);
  });
});
