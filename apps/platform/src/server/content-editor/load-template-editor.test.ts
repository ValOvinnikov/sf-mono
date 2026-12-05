import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import { loadTemplateKinds } from '@platform/server/content-editor/load-template-kinds';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { COLOR_MODE } from '@shinefold/config';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { loadTemplateEditor } from './load-template-editor';

vi.mock('@platform/server/content-editor/load-template-kinds', () => ({
  loadTemplateKinds: vi.fn(),
}));
vi.mock('@platform/server/content-editor/load-module-section-uses', () => ({
  loadModuleSectionUses: vi.fn(),
}));
vi.mock('@platform/server/content-editor/load-site-color-mode', () => ({
  loadSiteColorMode: vi.fn(),
}));

const editorFaker = createMockFaker(84871);

const MOCK_POST_TEMPLATE_TYPE = 'template_post' as const;
const MOCK_TEMPLATE = {
  id: MOCK_CONTENT_DOCUMENT_ID,
  title: editorFaker.lorem.words(2),
  useCount: 1,
};
const MOCK_KINDS = [
  { type: MOCK_POST_TEMPLATE_TYPE, templates: [MOCK_TEMPLATE] },
];
const MOCK_SAMPLE_PAGE = {
  id: mockPageId(),
  type: 'page_post',
  title: editorFaker.lorem.words(3),
};
const MOCK_MODULE_USES = { [mockPageId()]: 2 };

describe(loadTemplateEditor, () => {
  it('gives the kind’s templates, the template’s pages and its section uses', async () => {
    const pagesOf = vi.fn(() => [MOCK_SAMPLE_PAGE]);
    vi.mocked(loadTemplateKinds).mockResolvedValueOnce({
      kinds: MOCK_KINDS,
      pagesOf,
    });
    vi.mocked(loadModuleSectionUses).mockResolvedValueOnce(MOCK_MODULE_USES);
    vi.mocked(loadSiteColorMode).mockResolvedValueOnce(COLOR_MODE.READER);

    expect(
      await loadTemplateEditor(mockTenant(), {
        _id: MOCK_CONTENT_DOCUMENT_ID,
        _type: MOCK_POST_TEMPLATE_TYPE,
      }),
    ).toEqual({
      kinds: MOCK_KINDS,
      templates: [MOCK_TEMPLATE],
      samplePages: [MOCK_SAMPLE_PAGE],
      moduleUses: MOCK_MODULE_USES,
      siteColorMode: COLOR_MODE.READER,
    });
    expect(pagesOf).toHaveBeenCalledWith(MOCK_CONTENT_DOCUMENT_ID);
  });
});
