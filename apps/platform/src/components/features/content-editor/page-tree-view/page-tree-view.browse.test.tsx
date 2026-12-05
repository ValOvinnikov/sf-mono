import { CONTENT_DOCUMENT_STATUS } from '@platform/constants/content-editor';
import {
  PAGE_TREE_GROUP,
  PAGE_TREE_GROUP_COOKIE,
  PAGE_TREE_PAGE_SIZE,
} from '@platform/constants/page-tree';
import { arrangePageTreeActions } from '@platform/testing/content-editor/arrange-page-tree-actions';
import { mockContentTrashLink } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_ADDED_PAGE_TITLE,
  MOCK_SUB_PAGE_TITLE,
  mockPageId,
  mockPageTreeInitial,
  mockPageTreeRow,
  mockPageTreeViewTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { customRender, screen } from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import type { TPageTreeRow } from '@platform/utils/page-tree/page-tree';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { PageTreeView } from './page-tree-view';

vi.mock('@platform/i18n/navigation');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/reorder-section-pages-action');

const t = makeEnTranslator('pageTree');
const tList = makeEnTranslator('contentList');
const tPaging = makeEnTranslator('pagination');
const MOCK_TOP_LEVEL_COUNT = 148;
const MOCK_SUB_PAGE_COUNT = 100;
const MOCK_DRAFT_COUNT = 2;
const MOCK_SEARCH = 'zebra';
const MOCK_UNMATCHED_SEARCH = 'quokka';
const MOCK_LONG_TITLE = 'Spring campaign: early access for founding members';
const MOCK_DRAFT_TITLE = 'Draft page';
const MOCK_FOUND_TITLE = `${MOCK_SUB_PAGE_TITLE} ${MOCK_SEARCH}`;
const MOCK_HOME_TITLE = t('fixedTitles.page_home');
const DRAFT_FILTER_KEY = 'status.DRAFT';
const SORT_LABEL = t('sortLabel', { sort: t('sort.UPDATED') });

const numberedTitle = (index: number) => `Page ${index + 1}`;

const numberedPages = (count: number, parentId: TPageTreeRow['parentId']) =>
  Array.from({ length: count }, (_, index) =>
    mockPageTreeRow({
      title: numberedTitle(index),
      parentId,
      updatedAt: new Date(2026, 0, index + 1),
    }),
  );

const MOCK_SECTION_ID = mockPageId();
const MOCK_SECTION = mockPageTreeRow({
  id: MOCK_SECTION_ID,
  title: MOCK_ADDED_PAGE_TITLE,
  updatedAt: new Date(2027, 0, 1),
  children: [
    mockPageTreeRow({
      title: MOCK_FOUND_TITLE,
      parentId: MOCK_SECTION_ID,
      status: CONTENT_DOCUMENT_STATUS.DRAFT,
    }),
    ...numberedPages(MOCK_SUB_PAGE_COUNT - 1, MOCK_SECTION_ID),
  ],
});

const setup = customRender(PageTreeView, {
  target: mockPageTreeViewTarget(),
  tree: {
    site: [mockPageTreeRow({ type: 'page_home' })],
    added: [
      MOCK_SECTION,
      mockPageTreeRow({
        title: MOCK_DRAFT_TITLE,
        status: CONTENT_DOCUMENT_STATUS.DRAFT,
      }),
      ...numberedPages(MOCK_TOP_LEVEL_COUNT - 2, null),
    ],
    legal: [],
  },
  initial: mockPageTreeInitial(),
  translationLanguage: undefined,
  trash: mockContentTrashLink(),
});

const tab = (group: string) =>
  screen.getByRole('tab', { name: new RegExp(`^${t(`groups.${group}`)}`) });

const link = (name: string) => screen.queryByRole('link', { name });

const button = (name: string) => screen.getByRole('button', { name });

const find = async (user: UserEvent, search: string) => {
  const findField = screen.getByRole('searchbox', { name: t('findLabel') });

  await user.type(findField, `${search}{Enter}`);
};

const linkTitles = () =>
  screen.getAllByRole('link').map(({ textContent }) => textContent);

describe(`<${PageTreeView.name}/> browsing many pages`, () => {
  let user: UserEvent;

  beforeEach(() => {
    user = userEvent.setup();
    arrangePageTreeActions();
  });

  describe('opened on Pages you added', () => {
    beforeEach(() => {
      setup();
    });

    it('moves to another kind by keyboard, says it is chosen and remembers it', async () => {
      const added = tab(PAGE_TREE_GROUP.ADDED);

      await user.click(added);
      await user.keyboard(USER_EVENT_KEY.ARROW_LEFT);
      await user.keyboard(USER_EVENT_KEY.ENTER);

      const site = tab(PAGE_TREE_GROUP.SITE);
      const home = link(MOCK_HOME_TITLE);
      expect(site).toHaveAttribute('aria-selected', String(true));
      expect(home).toBeVisible();
      expect(document.cookie).toContain(
        `${PAGE_TREE_GROUP_COOKIE}=${PAGE_TREE_GROUP.SITE}`,
      );
    });

    it('shows 25 top-level pages at a time, a page with sub-pages counting as one', async () => {
      const firstRange = screen.getByText(
        tList('showing', {
          from: 1,
          to: PAGE_TREE_PAGE_SIZE,
          count: MOCK_TOP_LEVEL_COUNT,
        }),
      );
      const section = link(MOCK_ADDED_PAGE_TITLE);
      expect(firstRange).toBeVisible();
      expect(section).toBeVisible();

      await user.click(button(tPaging('next')));

      const secondRange = screen.getByText(
        tList('showing', {
          from: PAGE_TREE_PAGE_SIZE + 1,
          to: PAGE_TREE_PAGE_SIZE * 2,
          count: MOCK_TOP_LEVEL_COUNT,
        }),
      );
      expect(secondRange).toBeVisible();
      expect(section).not.toBeInTheDocument();
    });

    it('shows 25 sub-pages, then 25 more, keeping focus in the list', async () => {
      await user.click(
        button(t('showChildren', { title: MOCK_ADDED_PAGE_TITLE })),
      );
      const lastShown = link(numberedTitle(PAGE_TREE_PAGE_SIZE - 2));
      const hidden = link(numberedTitle(PAGE_TREE_PAGE_SIZE - 1));
      expect(lastShown).toBeVisible();
      expect(hidden).not.toBeInTheDocument();

      await user.click(button(t('showMore')));

      const [firstAdded] = screen.getAllByRole('link', {
        name: numberedTitle(PAGE_TREE_PAGE_SIZE - 1),
      });
      expect(firstAdded).toHaveFocus();
    });

    it('sorts by title with numbers in number order', async () => {
      const sort = screen.getByRole('combobox', { name: SORT_LABEL });

      await user.click(sort);
      const byTitle = await screen.findByRole('option', {
        name: t('sort.TITLE'),
      });
      await user.click(byTitle);

      const titles = linkTitles();
      expect(titles).toContain(numberedTitle(8));
      expect(titles.indexOf(numberedTitle(8))).toBeLessThan(
        titles.indexOf(numberedTitle(9)),
      );
    });

    it('puts the page edited most recently first', () => {
      const titles = linkTitles();

      expect(titles.indexOf(MOCK_ADDED_PAGE_TITLE)).toBe(0);
    });

    it('finds a sub-page across kinds, shows where it lives, and clears back', async () => {
      await find(user, MOCK_SEARCH);

      const found = link(MOCK_FOUND_TITLE);
      const path = screen.getByText(MOCK_ADDED_PAGE_TITLE);
      const foundDrafts = button(tList(DRAFT_FILTER_KEY, { count: 1 }));
      expect(found).toBeVisible();
      expect(path).toBeVisible();
      expect(foundDrafts).toBeVisible();

      await user.click(button(t('clear')));

      const section = link(MOCK_ADDED_PAGE_TITLE);
      expect(section).toBeVisible();
    });

    it('says nothing matches and offers a way to clear', async () => {
      await find(user, MOCK_UNMATCHED_SEARCH);

      const message = screen.getByText(
        t('noMatches', { search: MOCK_UNMATCHED_SEARCH }),
      );
      const clear = button(t('clear'));
      expect(message).toBeVisible();
      expect(clear).toBeVisible();
    });

    it('shows only the drafts, sub-pages included, as many as the filter counts', async () => {
      await user.click(
        button(tList(DRAFT_FILTER_KEY, { count: MOCK_DRAFT_COUNT })),
      );

      const draft = link(MOCK_DRAFT_TITLE);
      const draftSubPage = link(MOCK_FOUND_TITLE);
      const published = link(numberedTitle(0));
      expect(draft).toBeVisible();
      expect(draftSubPage).toBeVisible();
      expect(published).not.toBeInTheDocument();
    });
  });

  it('keeps a long title to one line with the full text on hover', () => {
    setup({
      tree: {
        site: [],
        added: [mockPageTreeRow({ title: MOCK_LONG_TITLE })],
        legal: [],
      },
    });

    const hover = screen.getByTitle(MOCK_LONG_TITLE);
    const title = screen.getByRole('link', { name: MOCK_LONG_TITLE });
    expect(hover).toContainElement(title);
  });
});
