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
  mockPageTreeRow,
  mockPageTreeViewTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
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
const GROUP_TITLES = [t('groups.SITE'), t('groups.ADDED'), t('groups.LEGAL')];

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

const renderTree = async (device: TPreviewDevice) => {
  await renderScreen(
    <PageTreeView
      target={mockPageTreeViewTarget()}
      tree={MOCK_TREE}
      trash={mockContentTrashLink()}
    />,
    device,
  );
  for (const title of [
    MOCK_TOPICS_TITLE,
    MOCK_ADDED_PAGE_TITLE,
    MOCK_SUB_PAGE_TITLE,
  ]) {
    await openSubPages(title);
  }
};

const subPageStep = () =>
  linkBox(MOCK_TOPIC_TITLE).left - linkBox(MOCK_TOPICS_TITLE).left;

describe(`<${PageTreeView.name}/> in a browser`, () => {
  it.each([
    PREVIEW_DEVICE.DESKTOP,
    PREVIEW_DEVICE.TABLET,
    PREVIEW_DEVICE.PHONE,
  ])(
    'shows the three groups by their headings in one card at the %s width',
    async (device) => {
      await renderTree(device);

      for (const name of GROUP_TITLES) {
        await expect
          .element(page.getByRole('heading', { level: 2, name }))
          .toBeVisible();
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

  it.each([PREVIEW_DEVICE.DESKTOP, PREVIEW_DEVICE.PHONE])(
    'lines up fixed, added and legal page titles at the %s width',
    async (device) => {
      await renderTree(device);
      const homeLeft = linkBox(MOCK_HOME_TITLE).left;

      expect(linkBox(MOCK_GUIDE_PAGE_TITLE).left).toBe(homeLeft);
      expect(linkBox(MOCK_COOKIES_TITLE).left).toBe(homeLeft);
    },
  );

  describe('on a tablet', () => {
    beforeEach(async () => {
      await renderTree(PREVIEW_DEVICE.TABLET);
    });

    it('ends a deep page’s title before the URL column', () => {
      expect(linkBox(MOCK_DEEP_PAGE_TITLE).right).toBeLessThanOrEqual(
        boxOf(t('columnUrl')).left,
      );
    });
  });

  describe('on the desktop', () => {
    beforeEach(async () => {
      await renderTree(PREVIEW_DEVICE.DESKTOP);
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
    beforeEach(async () => {
      await renderTree(PREVIEW_DEVICE.PHONE);
    });

    it('hides the column headings and lines the second line up under the title', async () => {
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

    it('keeps a top-level page’s menu on its title line, with no moves', () => {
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

    it('puts the lock note on line two and Locked as the status', () => {
      const title = linkBox(MOCK_COOKIES_TITLE);
      const note = boxOf(t('keptUpToDate'));
      const locked = boxOf(t('locked'));

      expect(note.left).toBe(title.left);
      expect(note.top).toBeGreaterThanOrEqual(title.bottom);
      expect(locked.top).toBeGreaterThanOrEqual(title.bottom);
    });
  });
});
