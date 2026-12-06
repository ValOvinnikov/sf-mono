import { NO_TEMPLATE_MODULE_PAGES } from '@platform/components/features/content-editor/page-editor-view/template-module-pages';
import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { loadTemplateModulePages } from '@platform/server/content-editor/load-template-module-pages';
import { mockStoredContentDocument } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
  mockCtaModuleDocument,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { logger } from '@platform/utils/logger/logger';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

import { loadTemplateModulePagesAction } from './load-template-module-pages-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/load-template-module-pages');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db');

const MOCK_TENANT = mockTenant({ id: MOCK_TENANT_ID });
const MOCK_TEMPLATE_ID = mockPageId();
const MOCK_SECTION_ID = mockPageId();

const arrangeTemplate = (type = MOCK_LANDING_TEMPLATE_TYPE) =>
  vi.mocked(queries.contentDocuments.getContentDocument).mockResolvedValueOnce(
    mockStoredContentDocument({
      document: {
        _id: MOCK_TEMPLATE_ID,
        _type: type,
        [MODULES_FIELD]: [
          mockModuleMember(MOCK_CTA_MODULE_TYPE, MOCK_SECTION_ID),
        ],
      },
    }),
  );

describe(loadTemplateModulePagesAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(
      mockMembershipContext(MOCK_TENANT),
    );
  });

  describe('for a template', () => {
    beforeEach(() => {
      arrangeTemplate();
    });

    it('loads the pages of the template’s sections', async () => {
      vi.mocked(loadTemplateModulePages).mockResolvedValueOnce(
        NO_TEMPLATE_MODULE_PAGES,
      );

      const loaded = await loadTemplateModulePagesAction(
        MOCK_TENANT_ID,
        MOCK_TEMPLATE_ID,
      );

      expect(loaded).toBe(NO_TEMPLATE_MODULE_PAGES);
      expect(loadTemplateModulePages).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT,
        [MOCK_SECTION_ID],
      );
    });

    it('logs a failed read and gives nothing', async () => {
      vi.mocked(loadTemplateModulePages).mockRejectedValueOnce(new Error());

      await expect(
        loadTemplateModulePagesAction(MOCK_TENANT_ID, MOCK_TEMPLATE_ID),
      ).resolves.toBeUndefined();
      expect(logger.error).toHaveBeenCalledWith(
        CONTENT_EDITOR_LOG.TEMPLATE_MODULE_PAGES_FAILED,
        expect.objectContaining({ templateId: MOCK_TEMPLATE_ID }),
      );
    });
  });

  it('gives nothing for a document that is not a template', async () => {
    arrangeTemplate(mockCtaModuleDocument()._type);

    await expect(
      loadTemplateModulePagesAction(MOCK_TENANT_ID, MOCK_TEMPLATE_ID),
    ).resolves.toBeUndefined();
    expect(loadTemplateModulePages).not.toHaveBeenCalled();
  });

  it('gives nothing for a malformed tenant id, without reading', async () => {
    await expect(
      loadTemplateModulePagesAction(
        MOCK_TEMPLATE_ID.slice(1),
        MOCK_TEMPLATE_ID,
      ),
    ).resolves.toBeUndefined();
    expect(requireContentEditor).not.toHaveBeenCalled();
  });
});
