import { faker } from '@faker-js/faker';
import { ContentListView } from '@platform/components/features/content-editor/content-list-view';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import { SEGMENTED_LAYOUT } from '@platform/constants/segmented-control';
import {
  mockContentListEntry,
  mockContentListQuery,
  mockContentListTarget,
  mockContentTrashLink,
} from '@platform/testing/content-editor/list-fixtures';
import { mockContentListPage } from '@platform/testing/content-editor/list-page-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import {
  MIN_PHONE_CONTROL_HEIGHT_PX,
  STANDARD_CONTROL_HEIGHT_PX,
} from '@platform/testing/parity/control-heights';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { page } from 'vitest/browser';

import { SegmentedControl } from './segmented-control';

vi.mock('@platform/server/content/create-content-document-action');
vi.mock('@platform/server/content/duplicate-content-document-action');
vi.mock('@platform/server/content/move-content-document-to-trash-action');

faker.seed(8732);

const MOCK_GROUP_LABEL = faker.lorem.word();
const MOCK_SHORT_OPTIONS = faker.helpers.uniqueArray(faker.lorem.word, 3);
const MOCK_LONG_OPTIONS = Array.from({ length: 6 }, (_, index) => ({
  value: String(index),
  label: faker.lorem.words(3),
}));
const MOCK_GLYPH_OPTIONS = faker.helpers
  .uniqueArray(faker.lorem.word, 3)
  .map((label) => ({ value: label, label, glyph: <span>{label}</span> }));
const PHONE_GLYPH_TILE_HEIGHT_PX = 60;

const tContentList = makeEnTranslator('contentList');
const [TOPIC_TYPE] = CONTENT_SECTION_EDITORS[CONTENT_SECTION.TOPICS].types;

const rectOf = (element: Element) => element.getBoundingClientRect();

const optionRects = () =>
  page
    .getByRole('button')
    .elements()
    .map((element) => rectOf(element));

const groupElement = (name: string) =>
  page.getByRole('group', { name }).element();

describe(`<${SegmentedControl.name}/> in a browser`, () => {
  describe('as a strip', () => {
    it.each([
      PREVIEW_DEVICE.PHONE,
      PREVIEW_DEVICE.TABLET,
      PREVIEW_DEVICE.DESKTOP,
    ])(
      'keeps every option on one row inside the group at the %s width',
      async (device) => {
        await renderScreen(
          <SegmentedControl
            aria={{ label: MOCK_GROUP_LABEL }}
            options={MOCK_SHORT_OPTIONS.map((label) => ({
              value: label,
              label,
            }))}
            value={MOCK_SHORT_OPTIONS[1] ?? ''}
            onChange={vi.fn()}
            layout={SEGMENTED_LAYOUT.STRIP}
          />,
          device,
        );

        const group = rectOf(groupElement(MOCK_GROUP_LABEL));
        const [first, ...rest] = optionRects();

        for (const option of rest) {
          expect(option.top).toBe(first?.top);
        }
        for (const option of [first, ...rest]) {
          expect(option?.top).toBeGreaterThan(group.top);
          expect(option?.bottom).toBeLessThan(group.bottom);
        }
        await page.screenshot();
      },
    );

    it('makes every option at least 44px tall on a phone', async () => {
      await renderScreen(
        <SegmentedControl
          aria={{ label: MOCK_GROUP_LABEL }}
          options={MOCK_LONG_OPTIONS}
          value={MOCK_LONG_OPTIONS[0]?.value ?? ''}
          onChange={vi.fn()}
          layout={SEGMENTED_LAYOUT.STRIP}
        />,
        PREVIEW_DEVICE.PHONE,
      );

      for (const option of optionRects()) {
        expect(option.height).toBeGreaterThanOrEqual(
          MIN_PHONE_CONTROL_HEIGHT_PX,
        );
      }
    });

    it('scrolls the chosen option into view when the options overflow', async () => {
      const lastOption = MOCK_LONG_OPTIONS.at(-1);
      await renderScreen(
        <SegmentedControl
          aria={{ label: MOCK_GROUP_LABEL }}
          options={MOCK_LONG_OPTIONS}
          value={lastOption?.value ?? ''}
          onChange={vi.fn()}
          layout={SEGMENTED_LAYOUT.STRIP}
        />,
        PREVIEW_DEVICE.PHONE,
      );

      const group = groupElement(MOCK_GROUP_LABEL);
      const chosen = rectOf(
        page.getByRole('button', { name: lastOption?.label }).element(),
      );

      expect(group.scrollWidth).toBeGreaterThan(group.clientWidth);
      expect(group.scrollLeft).toBeGreaterThan(0);
      expect(chosen.right).toBeLessThanOrEqual(rectOf(group).right);
      await page.screenshot();
    });

    it('stands as tall as the search field beside it, level at top and bottom', async () => {
      await renderScreen(
        <ContentListView
          target={mockContentListTarget({ section: CONTENT_SECTION.TOPICS })}
          query={mockContentListQuery()}
          list={mockContentListPage({
            rows: [mockContentListEntry({ type: TOPIC_TYPE })],
          })}
          trash={mockContentTrashLink()}
        />,
        PREVIEW_DEVICE.DESKTOP,
      );

      const strip = rectOf(groupElement(tContentList('columnStatus')));
      const search = rectOf(
        page
          .getByRole('searchbox', { name: tContentList('searchLabel') })
          .element(),
      );

      expect(strip.height).toBe(STANDARD_CONTROL_HEIGHT_PX);
      expect(search.height).toBe(STANDARD_CONTROL_HEIGHT_PX);
      expect(strip.top).toBe(search.top);
      expect(strip.bottom).toBe(search.bottom);
    });
  });

  it('wraps glyph options into two columns of tiles on a phone', async () => {
    await renderScreen(
      <SegmentedControl
        aria={{ label: MOCK_GROUP_LABEL }}
        options={MOCK_GLYPH_OPTIONS}
        value={MOCK_GLYPH_OPTIONS[0]?.value ?? ''}
        onChange={vi.fn()}
      />,
      PREVIEW_DEVICE.PHONE,
    );

    const [first, second, third] = optionRects();

    expect(second?.top).toBe(first?.top);
    expect(third?.top).toBeGreaterThan(first?.bottom ?? 0);
    expect(third?.left).toBe(first?.left);
    expect(first?.height).toBe(PHONE_GLYPH_TILE_HEIGHT_PX);
    await page.screenshot();
  });
});
