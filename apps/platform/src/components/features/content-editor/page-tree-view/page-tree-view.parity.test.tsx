import {
  PAGE_TREE_FOOTER_TEST_ID,
  PAGE_TREE_GROUP,
  PAGE_TREE_PAGE_SIZE,
  PAGE_TREE_TOOLBAR_TEST_ID,
  type TPageTreeGroup,
} from '@platform/constants/page-tree';
import {
  PAGES_BOARD_PARITY_NAME as NAME,
  PARITY_BOARD,
  PARITY_BOARD_PATH,
} from '@platform/constants/parity';
import { PARITY_WIDTH_PROPERTIES } from '@platform/constants/parity-properties';
import {
  PREVIEW_DEVICE,
  PREVIEW_DEVICE_HEIGHT,
  PREVIEW_DEVICE_WIDTH,
  type TPreviewDevice,
} from '@platform/constants/preview';
import { MOCK_TOPIC_TITLE } from '@platform/testing/content-editor/fixtures';
import { mockContentTrashLink } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_ADDED_PAGE_TITLE,
  MOCK_DEEP_PAGE_TITLE,
  MOCK_FIXED_PAGE_ADDRESS,
  MOCK_GUIDE_PAGE_TITLE,
  MOCK_INDEX_PAGE_ADDRESS,
  MOCK_SUB_PAGE_TITLE,
  mockPageId,
  mockPageTreeInitial,
  mockPageTreeRow,
  mockPageTreeViewTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { USER_EVENT_KEY } from '@platform/testing/keyboard';
import { expectScreenMatchesBoard } from '@platform/testing/parity/expect-screen-matches-board';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { page, userEvent } from 'vitest/browser';

import { PageTreeView } from './page-tree-view';

const t = makeEnTranslator('pageTree');
const tRows = makeEnTranslator('sortableRows');
const tList = makeEnTranslator('contentList');
const MOCK_TOPICS_TITLE = t('fixedTitles.page_topicIndex');
const MOCK_HOME_TITLE = t('fixedTitles.page_home');
const MOCK_COOKIES_TITLE = t('fixedTitles.page_cookieStatement');
const MOCK_ADDED_PAGE_ID = mockPageId();
const MOCK_SUB_PAGE_ID = mockPageId();
const MOCK_TREE = {
  site: [
    mockPageTreeRow({ type: 'page_home', address: MOCK_FIXED_PAGE_ADDRESS }),
    mockPageTreeRow({
      type: 'page_topicIndex',
      address: MOCK_INDEX_PAGE_ADDRESS,
      children: [
        mockPageTreeRow({ type: 'page_topic', title: MOCK_TOPIC_TITLE }),
      ],
    }),
  ],
  added: [
    mockPageTreeRow({
      id: MOCK_ADDED_PAGE_ID,
      title: MOCK_ADDED_PAGE_TITLE,
      children: [
        mockPageTreeRow({
          id: MOCK_SUB_PAGE_ID,
          title: MOCK_SUB_PAGE_TITLE,
          parentId: MOCK_ADDED_PAGE_ID,
          children: [
            mockPageTreeRow({
              title: MOCK_DEEP_PAGE_TITLE,
              parentId: MOCK_SUB_PAGE_ID,
            }),
          ],
        }),
      ],
    }),
    mockPageTreeRow({ title: MOCK_GUIDE_PAGE_TITLE, isGuide: true }),
  ],
  legal: [mockPageTreeRow({ type: 'page_cookieStatement' })],
};
const COLUMN_NAMES = [
  t('columnPage'),
  t('columnUrl'),
  tList('columnLanguages'),
  tList('columnStatus'),
];
const BOARD = PARITY_BOARD_PATH[PARITY_BOARD.PAGES];
const MOCK_OLDER_PAGE_DATE = new Date(2000, 0, 1);
const MOCK_PAGED_TREE = {
  ...MOCK_TREE,
  added: [
    ...MOCK_TREE.added,
    ...Array.from({ length: PAGE_TREE_PAGE_SIZE }, () =>
      mockPageTreeRow({ updatedAt: MOCK_OLDER_PAGE_DATE }),
    ),
  ],
};
const BELOW_PAGE_HEADER_PROPERTIES = ['top'] as const;
const ROW_AS_TABLE_ROW_PROPERTIES = [
  ...BELOW_PAGE_HEADER_PROPERTIES,
  'height',
  'background-color',
  'border-bottom-color',
] as const;
const FIND_CLEAR_PROPERTIES = [
  ...BELOW_PAGE_HEADER_PROPERTIES,
  ...PARITY_WIDTH_PROPERTIES,
  'padding-right',
] as const;
const MOCK_FIND = MOCK_SUB_PAGE_TITLE.slice(0, 4);

const boxOf = (text: string) =>
  page
    .getByText(text, { exact: true })
    .first()
    .element()
    .getBoundingClientRect();

const linkBox = (name: string) =>
  page
    .getByRole('link', { name, exact: true })
    .element()
    .getBoundingClientRect();

const openSubPages = async (title: string) => {
  await userEvent.click(
    page.getByRole('button', { name: t('showChildren', { title }) }),
  );
};

const shownRowControls = (title: string) =>
  [
    tRows('moveUp', { title }),
    tRows('moveDown', { title }),
    tList('rowActionsLabel', { title }),
  ].flatMap((name) => {
    const control = page.getByRole('button', { name }).query();
    return control ? [control.getBoundingClientRect()] : [];
  });

const isApart = (a: DOMRect, b: DOMRect) =>
  a.right <= b.left ||
  b.right <= a.left ||
  a.bottom <= b.top ||
  b.bottom <= a.top;

const OPENED_TITLES: Record<TPageTreeGroup, string[]> = {
  [PAGE_TREE_GROUP.SITE]: [MOCK_TOPICS_TITLE],
  [PAGE_TREE_GROUP.ADDED]: [MOCK_ADDED_PAGE_TITLE, MOCK_SUB_PAGE_TITLE],
  [PAGE_TREE_GROUP.LEGAL]: [],
};

const renderTree = async (
  device: TPreviewDevice,
  group: TPageTreeGroup = PAGE_TREE_GROUP.ADDED,
  tree = MOCK_TREE,
) => {
  await renderScreen(
    <PageTreeView
      target={mockPageTreeViewTarget()}
      tree={tree}
      initial={mockPageTreeInitial({ group })}
      translationLanguage={undefined}
      trash={mockContentTrashLink()}
    />,
    device,
  );
  for (const title of OPENED_TITLES[group]) {
    await openSubPages(title);
  }
};

const rowOf = (title: string) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('link', { name: title, exact: true }) })
    .last();

const listElements = () => [
  {
    name: NAME.PAGE_CATEGORIES,
    locator: page.getByRole('tablist', { name: t('groupsLabel') }),
    skipped: BELOW_PAGE_HEADER_PROPERTIES,
  },
  {
    name: NAME.PAGE_CATEGORY,
    locator: page.getByRole('tab').first(),
    skipped: [...BELOW_PAGE_HEADER_PROPERTIES, ...PARITY_WIDTH_PROPERTIES],
  },
  {
    name: NAME.LIST_TOOLBAR,
    locator: page.getByTestId(PAGE_TREE_TOOLBAR_TEST_ID),
    skipped: BELOW_PAGE_HEADER_PROPERTIES,
  },
  {
    name: NAME.FIND,
    locator: page.getByRole('searchbox', { name: t('findLabel') }),
    skipped: FIND_CLEAR_PROPERTIES,
  },
  {
    name: NAME.STATUS_FILTER,
    locator: page.getByRole('group', { name: tList('columnStatus') }),
    skipped: [...BELOW_PAGE_HEADER_PROPERTIES, ...PARITY_WIDTH_PROPERTIES],
  },
  {
    name: NAME.SORT,
    locator: page.getByRole('combobox').first(),
    skipped: [...BELOW_PAGE_HEADER_PROPERTIES, ...PARITY_WIDTH_PROPERTIES],
  },
  {
    name: NAME.PAGE_ROW,
    locator: rowOf(MOCK_GUIDE_PAGE_TITLE),
    skipped: ROW_AS_TABLE_ROW_PROPERTIES,
  },
  {
    name: NAME.LIST_FOOT,
    locator: page.getByTestId(PAGE_TREE_FOOTER_TEST_ID),
    skipped: BELOW_PAGE_HEADER_PROPERTIES,
  },
];

const subPageStep = () =>
  linkBox(MOCK_TOPIC_TITLE).left - linkBox(MOCK_TOPICS_TITLE).left;

describe(`<${PageTreeView.name}/> in a browser`, () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('matches the Pages board’s kind cards, toolbar, rows and foot', async () => {
    await renderTree(
      PREVIEW_DEVICE.DESKTOP,
      PAGE_TREE_GROUP.ADDED,
      MOCK_PAGED_TREE,
    );

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: listElements(),
    });
  });

  it('matches the Pages board’s found row', async () => {
    await renderTree(PREVIEW_DEVICE.DESKTOP);
    const find = page.getByRole('searchbox', { name: t('findLabel') });

    await userEvent.fill(find, MOCK_FIND);
    await userEvent.keyboard(USER_EVENT_KEY.ENTER);

    await expectScreenMatchesBoard({
      board: BOARD,
      device: PREVIEW_DEVICE.DESKTOP,
      elements: [
        {
          name: NAME.FOUND_ROW,
          locator: rowOf(MOCK_SUB_PAGE_TITLE),
          skipped: ROW_AS_TABLE_ROW_PROPERTIES,
        },
      ],
    });
  });

  it.each([
    PREVIEW_DEVICE.DESKTOP,
    PREVIEW_DEVICE.TABLET,
    PREVIEW_DEVICE.PHONE,
  ])(
    'shows the three kinds as tabs without scrolling sideways at the %s width',
    async (device) => {
      await renderTree(device);
      const tabs = page.getByRole('tab').elements();
      const [first] = tabs;

      expect(tabs).toHaveLength(Object.keys(PAGE_TREE_GROUP).length);
      for (const tab of tabs) {
        expect(tab.getBoundingClientRect().top).toBe(
          first?.getBoundingClientRect().top,
        );
      }
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
        PREVIEW_DEVICE_WIDTH[device],
      );
      await page.screenshot();
    },
  );

  it.each([PREVIEW_DEVICE.TABLET, PREVIEW_DEVICE.PHONE])(
    'keeps a deep page’s title clear of its row controls at the %s width',
    async (device) => {
      await renderTree(device);
      const title = linkBox(MOCK_DEEP_PAGE_TITLE);

      for (const control of shownRowControls(MOCK_DEEP_PAGE_TITLE)) {
        expect(isApart(title, control)).toBe(true);
      }
    },
  );

  describe('on a tablet', () => {
    beforeEach(async () => {
      await renderTree(PREVIEW_DEVICE.TABLET);
    });

    it('cuts a deep page’s title short before the URL column', () => {
      const shownTitle = page
        .getByTitle(MOCK_DEEP_PAGE_TITLE, { exact: true })
        .element()
        .getBoundingClientRect();

      expect(shownTitle.right).toBeLessThanOrEqual(boxOf(t('columnUrl')).left);
    });
  });

  describe('on the desktop', () => {
    beforeEach(async () => {
      await renderTree(PREVIEW_DEVICE.DESKTOP, PAGE_TREE_GROUP.SITE);
    });

    it('puts each row’s address under the URL column', async () => {
      const addressHeading = boxOf(t('columnUrl'));

      for (const name of COLUMN_NAMES) {
        await expect
          .element(page.getByText(name, { exact: true }).first())
          .toBeVisible();
      }
      expect(boxOf(MOCK_INDEX_PAGE_ADDRESS).left).toBe(addressHeading.left);
    });

    it('indents a sub-page by the same step on a phone', async () => {
      const desktopStep = subPageStep();

      await page.viewport(
        PREVIEW_DEVICE_WIDTH[PREVIEW_DEVICE.PHONE],
        PREVIEW_DEVICE_HEIGHT[PREVIEW_DEVICE.PHONE],
      );

      expect(subPageStep()).toBe(desktopStep);
    });
  });

  describe('on a phone', () => {
    it('hides the column headings and lines the second line up under the title', async () => {
      await renderTree(PREVIEW_DEVICE.PHONE, PAGE_TREE_GROUP.SITE);
      const topicsTitle = linkBox(MOCK_TOPICS_TITLE);
      const topicsAddress = boxOf(MOCK_INDEX_PAGE_ADDRESS);
      const homeTitle = linkBox(MOCK_HOME_TITLE);
      const homeAddress = boxOf(MOCK_FIXED_PAGE_ADDRESS);

      await expect
        .element(page.getByText(t('columnPage'), { exact: true }))
        .not.toBeVisible();
      expect(topicsAddress.left).toBe(topicsTitle.left);
      expect(topicsAddress.top).toBeGreaterThanOrEqual(topicsTitle.bottom);
      expect(homeTitle.left).toBe(topicsTitle.left);
      expect(homeAddress.left).toBe(homeTitle.left);
    });

    it('keeps a top-level page’s menu on its title line, with no moves', async () => {
      await renderTree(PREVIEW_DEVICE.PHONE);
      const title = linkBox(MOCK_ADDED_PAGE_TITLE);
      const titleMiddle = (title.top + title.bottom) / 2;
      const menu = page
        .getByRole('button', {
          name: tList('rowActionsLabel', { title: MOCK_ADDED_PAGE_TITLE }),
        })
        .element()
        .getBoundingClientRect();
      const moveUp = page
        .getByRole('button', {
          name: tRows('moveUp', { title: MOCK_ADDED_PAGE_TITLE }),
        })
        .query();

      expect(menu.top).toBeLessThanOrEqual(titleMiddle);
      expect(menu.bottom).toBeGreaterThanOrEqual(titleMiddle);
      expect(menu.left).toBeGreaterThan(title.right);
      expect(moveUp).toBeNull();
    });

    it('puts the lock note on line two and Locked as the status', async () => {
      await renderTree(PREVIEW_DEVICE.PHONE, PAGE_TREE_GROUP.LEGAL);
      const title = linkBox(MOCK_COOKIES_TITLE);
      const note = boxOf(t('keptUpToDate'));
      const locked = boxOf(t('locked'));

      expect(note.left).toBe(title.left);
      expect(note.top).toBeGreaterThanOrEqual(title.bottom);
      expect(locked.top).toBeGreaterThanOrEqual(title.bottom);
    });
  });
});
