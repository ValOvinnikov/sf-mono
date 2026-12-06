import { mockContentDocumentTranslation } from '@platform/testing/content-editor/guide-fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
  mockLandingPageDocument,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';

import {
  loadModuleSectionUses,
  otherPageGroups,
} from './load-module-section-uses';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      listContentDocumentUses: vi.fn(),
      listContentDocumentTranslations: vi.fn(),
    },
  },
}));

const MOCK_MODULE_ID = mockPageId();
const MOCK_PAGE = mockLandingPageDocument({
  modules: [mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_MODULE_ID)],
});
const MOCK_TRANSLATION_ID = mockPageId();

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
      mockContentDocumentTranslation({ id: MOCK_TRANSLATION_ID }),
    ]);

    expect(await loadModuleSectionUses(MOCK_TENANT_ID, MOCK_PAGE)).toEqual({
      [MOCK_MODULE_ID]: 2,
    });
  });

  it('counts a page in several languages once', async () => {
    const translationGroupId = mockPageId();
    const templateId = mockPageId();
    vi.mocked(
      queries.contentDocuments.listContentDocumentUses,
    ).mockResolvedValueOnce({
      [MOCK_MODULE_ID]: {
        referrers: [],
        templatePages: [
          { ...mockPageListRow({ translationGroupId }), templateId },
          { ...mockPageListRow({ translationGroupId }), templateId },
        ],
      },
    });
    vi.mocked(
      queries.contentDocuments.listContentDocumentTranslations,
    ).mockResolvedValueOnce([]);

    expect(await loadModuleSectionUses(MOCK_TENANT_ID, MOCK_PAGE)).toEqual({
      [MOCK_MODULE_ID]: 1,
    });
  });
});

describe(otherPageGroups, () => {
  it('counts a post holding a section, and not a page holding it itself', () => {
    const post = mockPageListRow({ type: POST_PAGE_TYPE });

    expect(
      otherPageGroups(
        { referrers: [post, mockPageListRow()], templatePages: [] },
        new Set(),
      ),
    ).toEqual([[post]]);
  });

  it('leaves out the pages that use a section only through an own template', () => {
    const ownTemplateId = mockPageId();
    const outsidePage = mockPageListRow({ type: POST_PAGE_TYPE });

    expect(
      otherPageGroups(
        {
          referrers: [outsidePage],
          templatePages: [{ ...mockPageListRow(), templateId: ownTemplateId }],
        },
        new Set([ownTemplateId]),
      ),
    ).toEqual([[outsidePage]]);
  });
});
