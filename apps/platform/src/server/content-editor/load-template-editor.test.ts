import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import { loadModuleSectionUses } from '@platform/server/content-editor/load-module-section-uses';
import { loadSiteColorMode } from '@platform/server/content-editor/load-site-color-mode';
import { loadTemplatePages } from '@platform/server/content-editor/load-template-pages';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { COLOR_MODE } from '@shinefold/config';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { loadTemplateEditor } from './load-template-editor';

vi.mock('@platform/server/content-editor/load-template-pages', () => ({
  loadTemplatePages: vi.fn(),
}));
vi.mock('@platform/server/content-editor/load-module-section-uses', () => ({
  loadModuleSectionUses: vi.fn(),
}));
vi.mock('@platform/server/content-editor/load-site-color-mode', () => ({
  loadSiteColorMode: vi.fn(),
}));

const editorFaker = createMockFaker(84871);

const MOCK_PAGE = {
  id: mockPageId(),
  type: 'page_post',
  title: editorFaker.lorem.words(3),
};
const MOCK_MODULE_USES = { [mockPageId()]: 2 };

describe(loadTemplateEditor, () => {
  it('gives the template’s pages and its section uses', async () => {
    const tenant = mockTenant();
    vi.mocked(loadTemplatePages).mockResolvedValueOnce([MOCK_PAGE]);
    vi.mocked(loadModuleSectionUses).mockResolvedValueOnce(MOCK_MODULE_USES);
    vi.mocked(loadSiteColorMode).mockResolvedValueOnce(COLOR_MODE.READER);

    expect(
      await loadTemplateEditor(tenant, {
        _id: MOCK_CONTENT_DOCUMENT_ID,
        _type: PAGE_TEMPLATE_TYPE,
      }),
    ).toEqual({
      pages: [MOCK_PAGE],
      moduleUses: MOCK_MODULE_USES,
      siteColorMode: COLOR_MODE.READER,
    });
    expect(loadTemplatePages).toHaveBeenCalledWith(
      tenant,
      MOCK_CONTENT_DOCUMENT_ID,
    );
  });
});
