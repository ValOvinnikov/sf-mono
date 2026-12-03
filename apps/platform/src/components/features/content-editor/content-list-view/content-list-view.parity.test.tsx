import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { PREVIEW_DEVICE } from '@platform/constants/preview';
import {
  mockContentListEntry,
  mockContentListPage,
  mockContentListQuery,
  mockContentListTarget,
  mockContentTrashLink,
} from '@platform/testing/content-editor/list-fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { page } from 'vitest/browser';

import { ContentListView } from './content-list-view';

vi.mock('@platform/server/content/create-content-document-action', () => ({
  createContentDocumentAction: vi.fn(),
}));
vi.mock('@platform/server/content/duplicate-content-document-action', () => ({
  duplicateContentDocumentAction: vi.fn(),
}));
vi.mock(
  '@platform/server/content/move-content-document-to-trash-action',
  () => ({ moveContentDocumentToTrashAction: vi.fn() }),
);

const tEditor = makeEnTranslator('contentEditor');
const [TOPIC_TYPE] = CONTENT_SECTION_EDITORS[CONTENT_SECTION.TOPICS].types;

describe(`<${ContentListView.name}/> in a browser`, () => {
  it.each([PREVIEW_DEVICE.DESKTOP, PREVIEW_DEVICE.PHONE])(
    'lays out the Topics list at the %s width',
    async (device) => {
      await renderScreen(
        <ContentListView
          target={mockContentListTarget({ section: CONTENT_SECTION.TOPICS })}
          query={mockContentListQuery()}
          list={mockContentListPage({
            rows: [mockContentListEntry({ type: TOPIC_TYPE })],
          })}
          trash={mockContentTrashLink()}
        />,
        device,
      );

      const heading = page.getByRole('heading', {
        level: 1,
        name: tEditor('sections.topics.name'),
      });
      await expect.element(heading).toBeVisible();
      await page.screenshot();
    },
  );
});
