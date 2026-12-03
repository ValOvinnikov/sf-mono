import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { MOCK_DRAFT_NOT_FOUND } from '@platform/testing/content-editor/editor-view-fixtures';
import { MOCK_LINK_TYPE_NAME } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_MODULE_ID,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';

import { loadContentDocumentAction } from './load-content-document-action';
import { reloadContentDocument } from './reload-content-document';

vi.mock('./reload-content-document', () => ({
  reloadContentDocument: vi.fn(),
}));

const load = (section: string) =>
  loadContentDocumentAction(MOCK_TENANT_ID, section, MOCK_MODULE_ID);

const reloadedTypes = () => vi.mocked(reloadContentDocument).mock.calls[0]?.[1];

describe(loadContentDocumentAction, () => {
  it('reloads a page’s section among the module types only', async () => {
    await load(CONTENT_SECTION.PAGES);
    const types = reloadedTypes();

    expect(types).toContain(MOCK_CTA_MODULE_TYPE);
    expect(types).not.toContain(MOCK_LINK_TYPE_NAME);
  });

  it('reloads nothing a section does not edit in place', async () => {
    await load(CONTENT_SECTION.LINKS);

    expect(reloadedTypes()).toEqual([]);
  });

  it('refuses a section that has no editor', async () => {
    await expect(load(CONTENT_SECTION.TRASH)).resolves.toEqual(
      MOCK_DRAFT_NOT_FOUND,
    );
    expect(reloadContentDocument).not.toHaveBeenCalled();
  });
});
