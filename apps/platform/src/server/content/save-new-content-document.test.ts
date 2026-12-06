import { CONTENT_DOCUMENT_LOG } from '@platform/constants/content-list';
import { MOCK_SIGN_IN_USER_ID } from '@platform/testing/auth/fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { errorResult } from '@shinefold/utils';

import { discardOrphanPageTemplate } from './discard-orphan-page-template';
import { saveNewContentDocument } from './save-new-content-document';

vi.mock('@platform/utils/logger/logger');
vi.mock('./discard-orphan-page-template');
vi.mock('@shinefold/db');

const MOCK_TEMPLATE_ID = mockPageId();
const MOCK_PAGE = mockLandingPageDocument();

const save = (createdTemplateIds: string[] = [MOCK_TEMPLATE_ID]) =>
  saveNewContentDocument({
    tenantId: MOCK_TENANT_ID,
    userId: MOCK_SIGN_IN_USER_ID,
    buildDocument: async (_id, onPageTemplateCreated) => {
      createdTemplateIds.forEach(onPageTemplateCreated);
      return MOCK_PAGE;
    },
    failureEvent: CONTENT_DOCUMENT_LOG.CREATE_FAILED,
  });

const saveDraft = vi.mocked(queries.contentDocuments.saveContentDocumentDraft);

const failSave = {
  'returns an error': () =>
    saveDraft.mockResolvedValueOnce(errorResult(undefined)),
  throws: () => saveDraft.mockRejectedValueOnce(new Error()),
};

describe(saveNewContentDocument, () => {
  it.each(Object.entries(failSave))(
    'discards the template the build created when the save %s',
    async (_failure, arrangeFailure) => {
      arrangeFailure();

      await expect(save()).resolves.toEqual({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
      });
      expect(discardOrphanPageTemplate).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_SIGN_IN_USER_ID,
        MOCK_TEMPLATE_ID,
      );
    },
  );

  describe('when the save throws', () => {
    beforeEach(failSave.throws);

    it('discards nothing when the build created no template', async () => {
      await save([]);

      expect(discardOrphanPageTemplate).not.toHaveBeenCalled();
    });

    it('logs a template it could not discard, still answering the failure', async () => {
      vi.mocked(discardOrphanPageTemplate).mockRejectedValueOnce(new Error());

      await expect(save()).resolves.toEqual({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
      });
      expect(logger.error).toHaveBeenCalledWith(
        CONTENT_DOCUMENT_LOG.TEMPLATE_DISCARD_FAILED,
        expect.objectContaining({ tenantId: MOCK_TENANT_ID }),
      );
    });
  });
});
