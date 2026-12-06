import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_EDITOR_LOG,
} from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { listModuleUses } from '@platform/server/content-editor/load-module-section-uses';
import {
  MOCK_CONTENT_MODEL_CONTEXT,
  MOCK_LINK_TITLE,
} from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_FAQ_MODULE_TYPE,
  MOCK_PRICING_MODULE_TYPE,
} from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockPageId,
  mockPageListRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { logger } from '@platform/utils/logger/logger';
import { LOCALE_ISO_CODES, MODULE_PACK } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';

import { listLibraryModulesAction } from './list-library-modules-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireContentEditor: vi.fn(),
}));
vi.mock(
  '@platform/server/content-editor/load-module-section-uses',
  async (importOriginal) => ({
    ...(await importOriginal()),
    listModuleUses: vi.fn(),
  }),
);
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { listContentDocumentRows: vi.fn() },
  },
}));

const libraryFaker = createMockFaker(84822);
const MOCK_NEWSLETTER_MODULE_TYPE = 'module_newsletter';
const MOCK_CTA_ID = mockPageId();
const MOCK_PAGE_ID = mockPageId();
const MOCK_ERROR = new Error(libraryFaker.lorem.sentence());

const listRows = vi.mocked(queries.contentDocuments.listContentDocumentRows);

describe(listLibraryModulesAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(
      mockMembershipContext(mockTenant()),
    );
    vi.mocked(buildContentModelContext).mockResolvedValue({
      ...MOCK_CONTENT_MODEL_CONTEXT,
      entitledModulePacks: [MODULE_PACK.CORE],
    });
  });

  it('lists the tenant’s modules with their languages and page uses', async () => {
    listRows.mockResolvedValueOnce([
      mockContentListRow({ id: MOCK_CTA_ID, type: MOCK_CTA_MODULE_TYPE }),
    ]);
    vi.mocked(listModuleUses).mockResolvedValueOnce({
      [MOCK_CTA_ID]: {
        referrers: [],
        templatePages: [
          {
            ...mockPageListRow({ id: MOCK_PAGE_ID }),
            templateId: mockPageId(),
          },
        ],
      },
    });

    const result = await listLibraryModulesAction(MOCK_TENANT_ID, [
      MOCK_CTA_MODULE_TYPE,
    ]);

    expect(result).toEqual({
      isLoaded: true,
      modules: [
        {
          id: MOCK_CTA_ID,
          type: MOCK_CTA_MODULE_TYPE,
          title: MOCK_LINK_TITLE,
          status: CONTENT_DOCUMENT_STATUS.DRAFT,
          languages: [LOCALE_ISO_CODES.EN],
          missingLanguages: [],
          useCount: 1,
        },
      ],
    });
  });

  it('marks the languages a module is missing', async () => {
    const { EN, NL } = LOCALE_ISO_CODES;
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockMembershipContext(mockTenant({ additionalLocales: [NL] })),
    );
    listRows.mockResolvedValueOnce([
      mockContentListRow({
        id: MOCK_CTA_ID,
        type: MOCK_CTA_MODULE_TYPE,
        missingLanguages: [NL],
      }),
    ]);
    vi.mocked(listModuleUses).mockResolvedValueOnce({});

    const result = await listLibraryModulesAction(MOCK_TENANT_ID, [
      MOCK_CTA_MODULE_TYPE,
    ]);

    expect(result).toEqual({
      isLoaded: true,
      modules: [
        {
          id: MOCK_CTA_ID,
          type: MOCK_CTA_MODULE_TYPE,
          title: MOCK_LINK_TITLE,
          status: CONTENT_DOCUMENT_STATUS.DRAFT,
          languages: [EN, NL],
          missingLanguages: [NL],
          useCount: 0,
        },
      ],
    });
  });

  it('reads only module types the plan includes and the features allow', async () => {
    listRows.mockResolvedValueOnce([]);

    await listLibraryModulesAction(MOCK_TENANT_ID, [
      MOCK_FAQ_MODULE_TYPE,
      MOCK_PRICING_MODULE_TYPE,
      MOCK_NEWSLETTER_MODULE_TYPE,
      'page_home',
    ]);

    const [[, titlePaths] = []] = listRows.mock.calls;
    expect(Object.keys(titlePaths ?? {})).toStrictEqual([MOCK_FAQ_MODULE_TYPE]);
  });

  it('reads nothing for malformed input', async () => {
    const result = await listLibraryModulesAction(MOCK_TENANT_ID, []);

    expect(result).toEqual({ isLoaded: false });
    expect(requireContentEditor).not.toHaveBeenCalled();
  });

  it('logs a failed read and reports nothing loaded', async () => {
    listRows.mockRejectedValueOnce(MOCK_ERROR);

    const result = await listLibraryModulesAction(MOCK_TENANT_ID, [
      MOCK_CTA_MODULE_TYPE,
    ]);
    const events = vi.mocked(logger.error).mock.calls.map(([event]) => event);

    expect(result).toEqual({ isLoaded: false });
    expect(events).toStrictEqual([CONTENT_EDITOR_LOG.MODULE_LIBRARY_FAILED]);
  });
});
