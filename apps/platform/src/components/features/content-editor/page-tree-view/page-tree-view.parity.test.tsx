import {
  PREVIEW_DEVICE,
  PREVIEW_DEVICE_HEIGHT,
  PREVIEW_DEVICE_WIDTH,
  type TPreviewDevice,
} from '@platform/constants/preview';
import {
  mockPageTreeRow,
  mockPageTreeTarget,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { page, userEvent } from 'vitest/browser';

import { PageTreeView } from './page-tree-view';

vi.mock('@platform/server/content/create-content-document-action');
vi.mock('@platform/server/content/duplicate-content-document-action');
vi.mock('@platform/server/content/create-sub-page-action');
vi.mock('@platform/server/content/move-page-action');
vi.mock('@platform/server/content/reorder-section-pages-action');

const t = makeEnTranslator('pageTree');
const tRows = makeEnTranslator('sortableRows');
const tList = makeEnTranslator('contentList');
const MOCK_TOPIC_TITLE = 'Gardening';
const MOCK_TOPICS_ADDRESS = '/blog/topics';
const MOCK_HOME_ADDRESS = '/';
const MOCK_ABOUT_TITLE = 'About';
const MOCK_GUIDE_TITLE = 'Handbook';
const MOCK_TOPICS_TITLE = t('fixedTitles.page_topicIndex');
const MOCK_HOME_TITLE = t('fixedTitles.page_home');
const MOCK_COOKIES_TITLE = t('fixedTitles.page_cookieStatement');
const MOCK_TREE = {
  site: [
    mockPageTreeRow({ type: 'page_home', address: MOCK_HOME_ADDRESS }),
    mockPageTreeRow({
      type: 'page_topicIndex',
      address: MOCK_TOPICS_ADDRESS,
      children: [
        mockPageTreeRow({ type: 'page_topic', title: MOCK_TOPIC_TITLE }),
      ],
    }),
  ],
  added: [
    mockPageTreeRow({ title: MOCK_ABOUT_TITLE }),
    mockPageTreeRow({ title: MOCK_GUIDE_TITLE, isGuide: true }),
  ],
  legal: [mockPageTreeRow({ type: 'page_cookieStatement' })],
};
const COLUMN_NAMES = [
  t('columnPage'),
  t('columnAddress'),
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
  page.getByRole('link', { name }).element().getBoundingClientRect();

const openTopics = () =>
  userEvent.click(
    page.getByRole('button', {
      name: t('showChildren', { title: MOCK_TOPICS_TITLE }),
    }),
  );

const renderTree = async (device: TPreviewDevice) => {
  await renderScreen(
    <PageTreeView target={mockPageTreeTarget()} tree={MOCK_TREE} />,
    device,
  );
  await openTopics();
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

  describe('on the desktop', () => {
    beforeEach(async () => {
      await renderTree(PREVIEW_DEVICE.DESKTOP);
    });

    it('puts each row’s address under the Address column', async () => {
      const addressHeading = boxOf(t('columnAddress'));

      for (const name of COLUMN_NAMES) {
        await expect
          .element(page.getByText(name, { exact: true }).first())
          .toBeVisible();
      }
      expect(boxOf(MOCK_TOPICS_ADDRESS).left).toBe(addressHeading.left);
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
      const topicsAddress = boxOf(MOCK_TOPICS_ADDRESS);
      const homeTitle = linkBox(MOCK_HOME_TITLE);
      const homeAddress = boxOf(MOCK_HOME_ADDRESS);

      await expect
        .element(page.getByText(t('columnPage'), { exact: true }))
        .not.toBeVisible();
      expect(topicsAddress.left).toBe(topicsTitle.left);
      expect(topicsAddress.top).toBeGreaterThanOrEqual(topicsTitle.bottom);
      expect(homeTitle.left).toBe(topicsTitle.left);
      expect(homeAddress.left).toBe(homeTitle.left);
    });

    it('keeps a page you added’s moves and menu on its title line', () => {
      const title = linkBox(MOCK_ABOUT_TITLE);
      const titleMiddle = (title.top + title.bottom) / 2;
      const controls = [
        tRows('moveUp', { title: MOCK_ABOUT_TITLE }),
        tRows('moveDown', { title: MOCK_ABOUT_TITLE }),
        tList('rowActionsLabel', { title: MOCK_ABOUT_TITLE }),
      ].map((name) =>
        page.getByRole('button', { name }).element().getBoundingClientRect(),
      );

      for (const control of controls) {
        expect(control.top).toBeLessThanOrEqual(titleMiddle);
        expect(control.bottom).toBeGreaterThanOrEqual(titleMiddle);
        expect(control.left).toBeGreaterThan(title.right);
      }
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
