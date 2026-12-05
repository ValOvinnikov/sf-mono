import {
  PREVIEW_DEVICE,
  PREVIEW_DEVICE_WIDTH,
} from '@platform/constants/preview';
import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import { resolveContentPreviewAction } from '@platform/server/content/resolve-content-preview-action';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import {
  mockInPlaceActions,
  mockModulePickerActions,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { inContentDocumentForm } from '@platform/testing/content-editor/render-in-content-document-form';
import { mockReadyDraftPreview } from '@platform/testing/draft-preview/fixtures';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { renderScreen } from '@platform/testing/parity/render-screen';
import { COLOR_MODE } from '@shinefold/config';
import { page } from 'vitest/browser';

import { TemplateEditorView } from './template-editor-view';

vi.mock('@platform/server/content/media/get-field-images-action', () => ({}));
vi.mock('@platform/server/content/media/list-media-action', () => ({}));
vi.mock(
  '@platform/server/content/list-reference-candidates-action',
  () => ({}),
);
vi.mock('@platform/server/content/list-saved-links-action', () => ({}));
vi.mock(
  '@platform/server/content/media/record-media-upload-action',
  () => ({}),
);
vi.mock('@platform/server/content/resolve-rich-text-links-action', () => ({}));
vi.mock(
  '@platform/server/content/save-pasted-rich-text-links-action',
  () => ({}),
);
vi.mock('@platform/server/content/save-rich-text-link-action', () => ({}));
vi.mock('@platform/server/content/resolve-content-preview-action');

const t = makeEnTranslator('templateEditor');
const tTabs = makeEnTranslator('viewTabs');
const MOCK_POST_TEMPLATE_TYPE = 'template_post';
const MOCK_SAMPLE_PAGE = { id: mockPageId(), type: 'page_post', title: '' };
const PHONE_WIDTH = PREVIEW_DEVICE_WIDTH[PREVIEW_DEVICE.PHONE];

describe(`<${TemplateEditorView.name}/> on a phone`, () => {
  beforeEach(async () => {
    vi.mocked(resolveContentPreviewAction).mockResolvedValue(
      mockReadyDraftPreview(),
    );
    await renderScreen(
      inContentDocumentForm(
        <TemplateEditorView
          kind={MOCK_POST_TEMPLATE_TYPE}
          tabs={TEMPLATE_KIND_TYPES.map((type) => ({ type, href: `/${type}` }))}
          templates={[
            { id: MOCK_CONTENT_DOCUMENT_ID, title: undefined, useCount: 1 },
          ].map((template) => ({ ...template, href: `/${template.id}` }))}
          preview={{
            samplePages: [MOCK_SAMPLE_PAGE],
            siteColorMode: COLOR_MODE.READER,
          }}
          sections={{
            moduleUses: {},
            inPlaceActions: mockInPlaceActions(),
            pickerActions: mockModulePickerActions(),
          }}
        />,
        {
          document: {
            _id: MOCK_CONTENT_DOCUMENT_ID,
            _type: MOCK_POST_TEMPLATE_TYPE,
            modules: [],
          },
        },
      ),
      PREVIEW_DEVICE.PHONE,
    );
  });

  it('scrolls the kind tabs sideways without widening the page', () => {
    const tabList = page
      .getByRole('navigation', { name: t('tabsLabel') })
      .element();

    expect(tabList.scrollWidth).toBeGreaterThan(tabList.clientWidth);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      PHONE_WIDTH,
    );
  });

  it('offers the preview as a tab', async () => {
    await expect
      .element(page.getByRole('tab', { name: tTabs('previewTab') }))
      .toBeVisible();
  });
});
