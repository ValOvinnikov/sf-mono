import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { MOCK_DRAFT_NOT_FOUND } from '@platform/testing/content-editor/editor-view-fixtures';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { loadContentDraftAction } from './load-content-draft-action';
import { reloadContentDocument } from './reload-content-document';

vi.mock('./reload-content-document', () => ({
  reloadContentDocument: vi.fn(),
}));

const load = (section: string) =>
  loadContentDraftAction(MOCK_TENANT_ID, section, MOCK_CONTENT_DOCUMENT_ID);

describe(loadContentDraftAction, () => {
  it('reloads the document among the section’s own types', async () => {
    await load(CONTENT_SECTION.LINKS);

    expect(reloadContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      CONTENT_SECTION_EDITORS[CONTENT_SECTION.LINKS].types,
      MOCK_CONTENT_DOCUMENT_ID,
    );
  });

  it('refuses a section that has no editor', async () => {
    await expect(load(createMockFaker(8417).lorem.word())).resolves.toEqual(
      MOCK_DRAFT_NOT_FOUND,
    );
    expect(reloadContentDocument).not.toHaveBeenCalled();
  });
});
