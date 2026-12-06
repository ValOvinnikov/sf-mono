import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import {
  CONTENT_LIST_PAGE_SIZE,
  CONTENT_LIST_STATUS,
} from '@platform/constants/content-list';
import { createContentDocumentAction } from '@platform/server/content/create-content-document-action';
import { duplicateContentDocumentAction } from '@platform/server/content/duplicate-content-document-action';
import { moveContentDocumentToTrashAction } from '@platform/server/content/move-content-document-to-trash-action';
import { mockDocumentInUseRefusal } from '@platform/testing/content-editor/document-in-use-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TITLE,
  MOCK_LINK_TYPE_NAME,
  MOCK_SCHEDULED_AT,
  MOCK_TOPIC_TITLE,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_LIST_PATH,
  MOCK_NEW_DOCUMENT_ID,
  MOCK_POSTS_LIST_TARGET,
  MOCK_TRASH_COUNT,
  mockContentDocumentHref,
  mockContentListEntry,
  mockContentListQuery,
  mockContentListTarget,
  mockContentTrashLink,
} from '@platform/testing/content-editor/list-fixtures';
import { mockContentListPage } from '@platform/testing/content-editor/list-page-fixtures';
import {
  MOCK_TRASH_SERVER_ERROR,
  MOCK_TRASH_SUCCESS,
} from '@platform/testing/content-editor/trash-fixtures';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import { customRender, screen, within } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockLocaleRouter } from '@platform/testing/mock-locale-router';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import {
  DAY_MONTH_SHORT,
  DAY_MONTH_SHORT_UTC,
  DAY_MONTH_YEAR_SHORT,
  HOUR_MINUTE,
} from '@platform/utils/date-format-options/date-format-options';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES, POST_PAGE_TYPE } from '@shinefold/config/constants';
import { STARTER_DOCUMENT_IDS } from '@shinefold/config/starter-content/starter-document-ids';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import type { Mock } from 'vitest';

import { ContentListView } from './content-list-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-content-document-action');
vi.mock('@platform/server/content/duplicate-content-document-action');
vi.mock('@platform/server/content/move-content-document-to-trash-action');

const t = makeEnTranslator('contentList');
const tTrash = makeEnTranslator('contentTrash');
const tSharedTrash = makeEnTranslator('contentEditor.trash');
const tEditor = makeEnTranslator('contentEditor');
const tLanguage = makeEnTranslator('languageNames');
const SCHEDULED_ON = tEditor('scheduledOn', {
  date: new Intl.DateTimeFormat(LOCALE_ISO_CODES.EN, {
    ...DAY_MONTH_SHORT_UTC,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }).format(MOCK_SCHEDULED_AT),
});
const MOCK_SEARCH = 'menu';
const MOCK_NOW = new Date(2026, 11, 4, 15, 0);
const MOCK_UPDATED_TODAY = new Date(2026, 11, 4, 14, 2);
const MOCK_UPDATED_THIS_YEAR = new Date(2026, 10, 28, 9, 30);
const MOCK_UPDATED_LAST_YEAR = new Date(2025, 10, 28, 9, 30);
const MOCK_TESTIMONIAL_TYPE = 'block_testimonial';
const MOCK_LINKS_NAME = tEditor('sections.links.name');
const MOCK_NEW_LINK = tEditor('sections.links.newAction');
const MOCK_NEW_HREF = mockContentDocumentHref(MOCK_NEW_DOCUMENT_ID);
const MOCK_ROW_ACTIONS = t('rowActionsLabel', { title: MOCK_LINK_TITLE });
const MOCK_DELETE_TITLE = tTrash('deleteTitle', { title: MOCK_LINK_TITLE });
const MOCK_DELETE = tSharedTrash('deleteButton');

const openRowDelete = async (user: UserEvent) => {
  const rowActions = screen.getByRole('button', { name: MOCK_ROW_ACTIONS });
  await user.click(rowActions);
  const deleteItem = await screen.findByRole('menuitem', { name: MOCK_DELETE });
  await user.click(deleteItem);
};

const confirmDelete = async (user: UserEvent) => {
  const confirm = screen.getByRole('button', { name: MOCK_DELETE });
  await user.click(confirm);
};

const setup = customRender(ContentListView, {
  target: mockContentListTarget(),
  query: mockContentListQuery(),
  list: mockContentListPage(),
  trash: mockContentTrashLink(),
});

describe(`<${ContentListView.name}/>`, () => {
  let user: UserEvent;
  let push: Mock;
  let refresh: Mock;

  beforeEach(() => {
    user = userEvent.setup();
    ({ push, refresh } = mockLocaleRouter());
    vi.mocked(moveContentDocumentToTrashAction).mockResolvedValue(
      MOCK_TRASH_SUCCESS,
    );
    vi.mocked(createContentDocumentAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
    vi.mocked(duplicateContentDocumentAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
  });

  describe('with a row', () => {
    beforeEach(() => {
      setup();
    });

    it('heads the page with the section and lists each document with its editor link', () => {
      const heading = screen.getByRole('heading', {
        level: 1,
        name: MOCK_LINKS_NAME,
      });
      const title = screen.getByRole('link', { name: MOCK_LINK_TITLE });
      const languages = screen.getByText(tLanguage(LOCALE_ISO_CODES.EN));

      expect(heading).toBeInTheDocument();
      expect(title).toHaveAttribute('href', mockContentDocumentHref());
      expect(languages).toBeInTheDocument();
    });

    it('opens the editor of the new draft', async () => {
      const newLink = screen.getByRole('button', { name: MOCK_NEW_LINK });

      await user.click(newLink);

      expect(createContentDocumentAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        CONTENT_SECTION.LINKS,
        MOCK_LINK_TYPE_NAME,
        { language: undefined },
      );
      expect(push).toHaveBeenCalledExactlyOnceWith(MOCK_NEW_HREF);
    });

    it('tells the person when the draft cannot be created', async () => {
      vi.mocked(createContentDocumentAction).mockResolvedValueOnce({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
      });
      const newLink = screen.getByRole('button', { name: MOCK_NEW_LINK });

      await user.click(newLink);
      const toast = await screen.findByText(t('createFailed'));

      expect(toast).toBeVisible();
      expect(push).not.toHaveBeenCalled();
    });

    it('duplicates a row and opens the copy', async () => {
      const menu = screen.getByRole('button', { name: MOCK_ROW_ACTIONS });

      await user.click(menu);
      const duplicate = await screen.findByRole('menuitem', {
        name: t('duplicateAction'),
      });
      await user.click(duplicate);

      expect(duplicateContentDocumentAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        CONTENT_SECTION.LINKS,
        MOCK_CONTENT_DOCUMENT_ID,
      );
      expect(push).toHaveBeenCalledExactlyOnceWith(MOCK_NEW_HREF);
    });

    it('links to the trash with its count', () => {
      const trashLink = screen.getByRole('link', {
        name: t('trashLink', { count: MOCK_TRASH_COUNT }),
      });

      expect(trashLink).toHaveAttribute('href', mockContentTrashLink().href);
    });

    it('shows the range of a single page', () => {
      const range = screen.getByText(
        t('showing', { from: 1, to: 1, count: 1 }),
      );

      expect(range).toBeInTheDocument();
    });

    describe('when the person deletes a row', () => {
      beforeEach(async () => {
        await openRowDelete(user);
      });

      it('asks first, saying a draft can be restored for 30 days', () => {
        const dialog = screen.getByRole('alertdialog', {
          name: MOCK_DELETE_TITLE,
        });
        const description = within(dialog).getByText(
          tSharedTrash('restorable'),
        );

        expect(description).toBeVisible();
        expect(moveContentDocumentToTrashAction).not.toHaveBeenCalled();
      });

      it('moves it to the trash once confirmed and refreshes the list', async () => {
        await confirmDelete(user);
        const toast = await screen.findByText(tSharedTrash('moved'));

        expect(
          moveContentDocumentToTrashAction,
        ).toHaveBeenCalledExactlyOnceWith(
          MOCK_TENANT_ID,
          CONTENT_SECTION.LINKS,
          MOCK_CONTENT_DOCUMENT_ID,
        );
        expect(toast).toBeVisible();
        expect(refresh).toHaveBeenCalledOnce();
      });

      it('lists where it is still linked and deletes nothing', async () => {
        vi.mocked(moveContentDocumentToTrashAction).mockResolvedValueOnce(
          mockDocumentInUseRefusal(),
        );

        await confirmDelete(user);
        const stillLinked = await screen.findByRole('alertdialog', {
          name: tEditor('inUse.title', { title: MOCK_LINK_TITLE }),
        });

        expect(stillLinked).toHaveAccessibleDescription(
          tEditor('inUse.description.DELETE'),
        );
        const movedToast = screen.queryByText(tSharedTrash('moved'));

        expect(movedToast).not.toBeInTheDocument();
        expect(refresh).not.toHaveBeenCalled();
      });

      it('keeps the row and says so when the delete fails', async () => {
        vi.mocked(moveContentDocumentToTrashAction).mockResolvedValueOnce(
          MOCK_TRASH_SERVER_ERROR,
        );

        await confirmDelete(user);
        const failure = await screen.findByText(tSharedTrash('deleteFailed'));

        expect(failure).toBeVisible();
        expect(refresh).not.toHaveBeenCalled();
      });
    });

    it('filters by status through the address', async () => {
      const published = screen.getByRole('button', {
        name: t(`status.${CONTENT_LIST_STATUS.PUBLISHED}`, { count: 0 }),
      });

      await user.click(published);

      expect(push).toHaveBeenCalledExactlyOnceWith(
        `${MOCK_CONTENT_LIST_PATH}?status=${CONTENT_LIST_STATUS.PUBLISHED}`,
      );
    });
  });

  it('warns that readers stop seeing a published row once deleted', async () => {
    setup({
      list: mockContentListPage({
        rows: [
          mockContentListEntry({ status: CONTENT_DOCUMENT_STATUS.PUBLISHED }),
        ],
      }),
    });

    await openRowDelete(user);
    const description = screen.getByText(tTrash('deleteDescription'));

    expect(description).toBeVisible();
  });

  it('lists a row’s languages by name alone', () => {
    setup({
      list: mockContentListPage({
        rows: [
          mockContentListEntry({
            languages: [LOCALE_ISO_CODES.EN, LOCALE_ISO_CODES.NL],
          }),
        ],
      }),
    });
    const languages = screen.getByText(
      `${tLanguage(LOCALE_ISO_CODES.EN)}, ${tLanguage(LOCALE_ISO_CODES.NL)}`,
    );

    expect(languages).toBeInTheDocument();
  });

  describe('when a row was updated', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'], now: MOCK_NOW });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it.each([
      {
        when: 'today',
        updatedAt: MOCK_UPDATED_TODAY,
        expected: t('updatedToday', {
          time: new Intl.DateTimeFormat(
            LOCALE_ISO_CODES.EN,
            HOUR_MINUTE,
          ).format(MOCK_UPDATED_TODAY),
        }),
      },
      {
        when: 'earlier this year',
        updatedAt: MOCK_UPDATED_THIS_YEAR,
        expected: new Intl.DateTimeFormat(
          LOCALE_ISO_CODES.EN,
          DAY_MONTH_SHORT,
        ).format(MOCK_UPDATED_THIS_YEAR),
      },
      {
        when: 'in an earlier year',
        updatedAt: MOCK_UPDATED_LAST_YEAR,
        expected: new Intl.DateTimeFormat(
          LOCALE_ISO_CODES.EN,
          DAY_MONTH_YEAR_SHORT,
        ).format(MOCK_UPDATED_LAST_YEAR),
      },
    ])('shows the short form when $when', ({ updatedAt, expected }) => {
      setup({
        list: mockContentListPage({
          rows: [mockContentListEntry({ updatedAt })],
        }),
      });
      const updated = screen.getByText(expected);

      expect(updated).toBeInTheDocument();
    });
  });

  it('names an untitled document by its type', () => {
    setup({
      list: mockContentListPage({
        rows: [mockContentListEntry({ title: undefined })],
      }),
    });
    const title = screen.getByRole('link', {
      name: mockUntitledTitle(MOCK_LINK_TYPE_NAME),
    });

    expect(title).toBeInTheDocument();
  });

  it('says the section is empty and still offers New', () => {
    setup({
      list: mockContentListPage({ rows: [], total: 0, sectionTotal: 0 }),
    });
    const empty = screen.getByText(tEditor('sections.links.empty'));
    const newLink = screen.getByRole('button', { name: MOCK_NEW_LINK });

    expect(empty).toBeInTheDocument();
    expect(newLink).toBeInTheDocument();
  });

  it.each([
    {
      what: 'status filter',
      query: { status: CONTENT_LIST_STATUS.PUBLISHED },
      message: tEditor('sections.links.noFilterMatches'),
    },
    {
      what: 'search text',
      query: { search: MOCK_SEARCH },
      message: tEditor('sections.links.noMatches', { search: MOCK_SEARCH }),
    },
  ])('says no document matches the $what', ({ query, message }) => {
    setup({
      query: mockContentListQuery(query),
      list: mockContentListPage({ rows: [], total: 0 }),
    });
    const empty = screen.getByText(message);

    expect(empty).toBeInTheDocument();
  });

  it('shows the range and pagination for more than one page', () => {
    const total = CONTENT_LIST_PAGE_SIZE + 1;
    setup({
      list: mockContentListPage({
        total,
        totalPages: 2,
        rows: Array.from({ length: CONTENT_LIST_PAGE_SIZE }, (_, index) =>
          mockContentListEntry({ id: String(index) }),
        ),
      }),
    });
    const range = screen.getByText(
      t('showing', { from: 1, to: CONTENT_LIST_PAGE_SIZE, count: total }),
    );
    const next = screen.getByRole('link', {
      name: makeEnTranslator('pagination')('next'),
    });

    expect(range).toBeInTheDocument();
    expect(next).toHaveAttribute('href', `${MOCK_CONTENT_LIST_PATH}?page=2`);
  });

  describe('for reusable blocks', () => {
    beforeEach(() => {
      setup({
        target: mockContentListTarget({
          section: CONTENT_SECTION.REUSABLE_BLOCKS,
        }),
        list: mockContentListPage({
          rows: [mockContentListEntry({ type: MOCK_TESTIMONIAL_TYPE })],
        }),
      });
    });

    it('shows each row’s kind', () => {
      const kind = screen.getByText(t(`kinds.${MOCK_TESTIMONIAL_TYPE}`));

      expect(kind).toBeInTheDocument();
    });

    it('creates the kind chosen from New', async () => {
      const newBlock = screen.getByRole('button', {
        name: tEditor('sections.reusable-blocks.newAction'),
      });

      await user.click(newBlock);
      const testimonial = await screen.findByRole('menuitem', {
        name: t(`kinds.${MOCK_TESTIMONIAL_TYPE}`),
      });
      await user.click(testimonial);

      expect(createContentDocumentAction).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        CONTENT_SECTION.REUSABLE_BLOCKS,
        MOCK_TESTIMONIAL_TYPE,
        { language: undefined },
      );
    });
  });

  describe('for posts', () => {
    beforeEach(() => {
      setup({
        target: MOCK_POSTS_LIST_TARGET,
        list: mockContentListPage({
          rows: [
            mockContentListEntry({
              type: POST_PAGE_TYPE,
              status: CONTENT_DOCUMENT_STATUS.SCHEDULED,
              publishedAt: MOCK_SCHEDULED_AT,
              topicTitle: MOCK_TOPIC_TITLE,
              isToReview: true,
            }),
            mockContentListEntry({
              id: STARTER_DOCUMENT_IDS.BLOG_HERO,
              type: POST_PAGE_TYPE,
              title: undefined,
            }),
          ],
        }),
      });
    });

    it('shows each post’s topic, and None yet without one', () => {
      const topic = screen.getByText(MOCK_TOPIC_TITLE);
      const noTopic = screen.getByText(t('noTopic'));

      expect(topic).toBeInTheDocument();
      expect(noTopic).toBeInTheDocument();
    });

    it('marks only the post holding an AI suggestion as to review', () => {
      const toReview = screen.getAllByText(t('toReview'));

      expect(toReview).toHaveLength(1);
    });

    it('dates a scheduled post in its status', () => {
      const scheduled = screen.getByText(SCHEDULED_ON);

      expect(scheduled).toBeInTheDocument();
    });

    it('marks starter content as a sample and names an untitled post', () => {
      const untitled = screen.getByRole('link', {
        name: mockUntitledTitle(POST_PAGE_TYPE),
      });
      const sample = screen.getByText(t('sample'));

      expect(untitled).toBeInTheDocument();
      expect(sample).toBeInTheDocument();
    });

    it('offers the Scheduled filter after Changed', () => {
      const scheduled = screen.getByRole('button', {
        name: t(`status.${CONTENT_LIST_STATUS.SCHEDULED}`, { count: 0 }),
      });

      expect(scheduled).toBeInTheDocument();
    });
  });
});
