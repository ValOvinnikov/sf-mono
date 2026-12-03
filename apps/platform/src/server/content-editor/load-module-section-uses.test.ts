import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
  mockLandingPageDocument,
  mockDocumentId,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageListRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { queries } from '@shinefold/db';

import { loadModuleSectionUses } from './load-module-section-uses';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      listContentDocumentUses: vi.fn(),
      listContentDocumentTranslations: vi.fn(),
    },
  },
}));

const MOCK_MODULE_ID = mockDocumentId();
const MOCK_PAGE = mockLandingPageDocument({
  modules: [mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_MODULE_ID)],
});
const MOCK_TRANSLATION_ID = mockDocumentId();

describe(loadModuleSectionUses, () => {
  it('reads nothing for a page without sections', async () => {
    expect(
      await loadModuleSectionUses(MOCK_TENANT_ID, mockLandingPageDocument()),
    ).toEqual({});
    expect(
      queries.contentDocuments.listContentDocumentUses,
    ).not.toHaveBeenCalled();
  });

  it('counts other pages using a section, not this page or its translations', async () => {
    const otherPage = mockPageListRow();
    const template = mockPageListRow({ type: MOCK_LANDING_TEMPLATE_TYPE });
    const templatePage = mockPageListRow();
    vi.mocked(
      queries.contentDocuments.listContentDocumentUses,
    ).mockResolvedValueOnce({
      [MOCK_MODULE_ID]: {
        referrers: [
          mockPageListRow({ id: MOCK_PAGE._id }),
          mockPageListRow({ id: MOCK_TRANSLATION_ID }),
          otherPage,
          template,
        ],
        templatePages: [
          { ...templatePage, templateId: template.id },
          { ...otherPage, templateId: template.id },
        ],
      },
    });
    vi.mocked(
      queries.contentDocuments.listContentDocumentTranslations,
    ).mockResolvedValueOnce([
      {
        id: MOCK_TRANSLATION_ID,
        language: undefined,
        hasDraft: true,
        hasPublished: false,
        isInTrash: false,
      },
    ]);

    expect(await loadModuleSectionUses(MOCK_TENANT_ID, MOCK_PAGE)).toEqual({
      [MOCK_MODULE_ID]: 2,
    });
  });
});
