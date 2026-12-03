import { createSubPageAction } from '@platform/server/content/create-sub-page-action';
import { movePageAction } from '@platform/server/content/move-page-action';
import { reorderSectionPagesAction } from '@platform/server/content/reorder-section-pages-action';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import {
  mockPageHref,
  mockPageTreeRow,
  mockPageTreeTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { STARTER_DOCUMENT_IDS } from '@shinefold/config/starter-content/starter-document-ids';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { PageTreeView } from './page-tree-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-content-document-action', () => ({
  createContentDocumentAction: vi.fn(),
}));
vi.mock('@platform/server/content/duplicate-content-document-action', () => ({
  duplicateContentDocumentAction: vi.fn(),
}));
vi.mock('@platform/server/content/create-sub-page-action', () => ({
  createSubPageAction: vi.fn(),
}));
vi.mock('@platform/server/content/move-page-action', () => ({
  movePageAction: vi.fn(),
}));
vi.mock('@platform/server/content/reorder-section-pages-action', () => ({
  reorderSectionPagesAction: vi.fn(),
}));

const t = makeEnTranslator('pageTree');
const tRows = makeEnTranslator('sortableRows');
const tEditor = makeEnTranslator('contentEditor');
const tList = makeEnTranslator('contentList');
const MOCK_SUCCESS = { outcome: ACTION_OUTCOME.SUCCESS };
const MOCK_TOPIC_TITLE = 'Gardening';
const MOCK_TOPIC = mockPageTreeRow({
  type: 'page_topic',
  title: MOCK_TOPIC_TITLE,
});
const MOCK_TOPIC_INDEX = mockPageTreeRow({
  type: 'page_topicIndex',
  children: [MOCK_TOPIC],
});
const MOCK_COOKIES = mockPageTreeRow({ type: 'page_cookieStatement' });
const MOCK_ABOUT_TITLE = 'About';
const MOCK_CONTACT_TITLE = 'Contact';
const MOCK_ABOUT = mockPageTreeRow({ title: MOCK_ABOUT_TITLE, isGuide: true });
const MOCK_CONTACT = mockPageTreeRow({ title: MOCK_CONTACT_TITLE });
const MOCK_TOPICS_TITLE = t('fixedTitles.page_topicIndex');
const MOCK_NEW_PAGE = tEditor('sections.pages.newAction');

const setup = customRender(PageTreeView, {
  target: mockPageTreeTarget(),
  tree: {
    site: [MOCK_TOPIC_INDEX],
    added: [MOCK_ABOUT, MOCK_CONTACT],
    legal: [MOCK_COOKIES],
  },
});

const MOCK_ADDED_TITLES = [MOCK_ABOUT_TITLE, MOCK_CONTACT_TITLE];

const button = (name: string) => screen.getByRole('button', { name });

const addedPageTitles = () =>
  screen
    .getAllByRole('link')
    .map(({ textContent }) => textContent)
    .filter((text) => MOCK_ADDED_TITLES.includes(text ?? ''));

const pickUp = async (user: UserEvent, title: string) => {
  const grip = button(tRows('reorder', { title }));

  grip.focus();
  await user.keyboard(USER_EVENT_KEY.ENTER);
};

describe(`<${PageTreeView.name}/>`, () => {
  let user: UserEvent;
  let push: Mock;

  beforeEach(() => {
    user = userEvent.setup();
    push = mockLocaleRouter().push;
    vi.mocked(movePageAction).mockResolvedValue(MOCK_SUCCESS);
    vi.mocked(reorderSectionPagesAction).mockResolvedValue(MOCK_SUCCESS);
    vi.mocked(createSubPageAction).mockResolvedValue({
      ...MOCK_SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
  });

  describe('on a live site', () => {
    beforeEach(() => {
      setup();
    });

    it('shows the three groups with the fixed pages’ own titles', () => {
      const topicsLink = screen.getByRole('link', {
        name: MOCK_TOPICS_TITLE,
      });
      const addedGroup = screen.getByText(t('groups.ADDED'));
      const legalGroup = screen.getByText(t('groups.LEGAL'));
      const lockedBadge = screen.getByText(t('locked'));
      const guideBadge = screen.getByText(t('guide'));

      expect(topicsLink).toBeVisible();
      expect(addedGroup).toBeVisible();
      expect(legalGroup).toBeVisible();
      expect(lockedBadge).toBeVisible();
      expect(guideBadge).toBeVisible();
    });

    it('expands an index to show its child pages', async () => {
      const toggle = button(t('showChildren', { title: MOCK_TOPICS_TITLE }));

      await user.click(toggle);

      const topicLink = screen.getByRole('link', { name: MOCK_TOPIC_TITLE });
      expect(topicLink).toHaveAttribute('href', mockPageHref(MOCK_TOPIC.id));
    });

    it('saves the new order after a keyboard reorder', async () => {
      await pickUp(user, MOCK_ABOUT_TITLE);
      await user.keyboard(USER_EVENT_KEY.ARROW_DOWN);
      await user.keyboard(USER_EVENT_KEY.ENTER);

      expect(reorderSectionPagesAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        {
          parentId: null,
          language: LOCALE_ISO_CODES.EN,
          pageIds: [MOCK_CONTACT.id, MOCK_ABOUT.id],
        },
      );
    });

    it('moves a page under the one above with the right arrow', async () => {
      await pickUp(user, MOCK_CONTACT_TITLE);
      await user.keyboard(USER_EVENT_KEY.ARROW_RIGHT);

      const subPageCount = screen.getByText(
        t('childCounts.page_landing', { count: 1 }),
      );
      expect(movePageAction).toHaveBeenCalledExactlyOnceWith(MOCK_TENANT_ID, {
        pageId: MOCK_CONTACT.id,
        parentId: MOCK_ABOUT.id,
        revision: MOCK_CONTACT.revision,
      });
      expect(subPageCount).toBeVisible();
    });

    it('disables the move buttons at the ends of a group', () => {
      const firstUp = button(tRows('moveUp', { title: MOCK_ABOUT_TITLE }));
      const lastDown = button(tRows('moveDown', { title: MOCK_CONTACT_TITLE }));

      expect(firstUp).toBeDisabled();
      expect(lastDown).toBeDisabled();
    });

    it('saves the order when a page is moved down with its button', async () => {
      const moveDown = button(tRows('moveDown', { title: MOCK_ABOUT_TITLE }));

      await user.click(moveDown);

      expect(reorderSectionPagesAction).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        expect.objectContaining({ pageIds: [MOCK_CONTACT.id, MOCK_ABOUT.id] }),
      );
    });

    it('puts the order back and says so when the save fails', async () => {
      vi.mocked(reorderSectionPagesAction).mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
      });
      const moveDown = button(tRows('moveDown', { title: MOCK_ABOUT_TITLE }));

      await user.click(moveDown);

      const toast = await screen.findByText(t('moveFailed'));
      expect(toast).toBeVisible();
      expect(addedPageTitles()).toEqual(MOCK_ADDED_TITLES);
    });

    it('opens a new sub-page from the row menu', async () => {
      const rowMenu = button(
        tList('rowActionsLabel', { title: MOCK_ABOUT_TITLE }),
      );

      await user.click(rowMenu);
      const addSubPage = await screen.findByRole('menuitem', {
        name: t('addSubPage'),
      });
      await user.click(addSubPage);

      expect(createSubPageAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_ABOUT.id,
      );
      expect(push).toHaveBeenCalledWith(mockPageHref(MOCK_NEW_DOCUMENT_ID));
    });
  });

  it('offers no reordering or new page on an archived site', () => {
    setup({ target: mockPageTreeTarget({ isArchived: true }) });

    const grip = screen.queryByRole('button', {
      name: tRows('reorder', { title: MOCK_ABOUT_TITLE }),
    });
    const newPage = screen.queryByRole('button', { name: MOCK_NEW_PAGE });

    expect(grip).not.toBeInTheDocument();
    expect(newPage).not.toBeInTheDocument();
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
});
