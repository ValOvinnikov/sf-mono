import { MOCK_SIGN_IN_USER_ID } from '@platform/testing/auth/fixtures';
import { mockStoredContentDocument } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_LANDING_TEMPLATE_TYPE,
  mockLandingPageDocument,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/tenant-identity';
import { ERROR_CODE } from '@shinefold/config/constants';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { discardOrphanPageTemplate } from './discard-orphan-page-template';
import {
  recordContentDeletedForever,
  recordContentTrashed,
} from './record-content-removed';

vi.mock('@shinefold/db');
vi.mock('./record-content-removed', () => ({
  recordContentTrashed: vi.fn(),
  recordContentDeletedForever: vi.fn(),
}));

const MOCK_TEMPLATE_ID = mockPageId();
const MOCK_EMPTY_TEMPLATE: TContentDocument = {
  _id: MOCK_TEMPLATE_ID,
  _type: MOCK_LANDING_TEMPLATE_TYPE,
};

const MOCK_TRASH_CHANGE = {
  type: MOCK_LANDING_TEMPLATE_TYPE,
  published: undefined,
};

const contentDocuments = vi.mocked(queries.contentDocuments);

const arrangeTemplate = (template = MOCK_EMPTY_TEMPLATE, pageCount = 0) => {
  contentDocuments.getContentDocument.mockResolvedValue(
    mockStoredContentDocument({ document: template }),
  );
  contentDocuments.countTemplatePages.mockResolvedValue({
    [MOCK_TEMPLATE_ID]: pageCount,
  });
  contentDocuments.moveContentDocumentToTrash.mockResolvedValue(
    okResult(MOCK_TRASH_CHANGE),
  );
  contentDocuments.deleteContentDocumentForever.mockResolvedValue({
    type: MOCK_LANDING_TEMPLATE_TYPE,
  });
};

const discard = () =>
  discardOrphanPageTemplate(
    MOCK_TENANT_ID,
    MOCK_SIGN_IN_USER_ID,
    MOCK_TEMPLATE_ID,
  );

describe(discardOrphanPageTemplate, () => {
  describe('with an empty template no page uses', () => {
    beforeEach(() => {
      arrangeTemplate();
    });

    it('trashes and deletes it, recording both in the audit log', async () => {
      await discard();

      expect(contentDocuments.moveContentDocumentToTrash).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        MOCK_TEMPLATE_ID,
        MOCK_SIGN_IN_USER_ID,
      );
      expect(recordContentTrashed).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_TEMPLATE_ID,
        MOCK_TRASH_CHANGE,
      );
      expect(recordContentDeletedForever).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_TEMPLATE_ID,
        MOCK_LANDING_TEMPLATE_TYPE,
      );
    });

    it('throws, deleting nothing, when it cannot be trashed', async () => {
      contentDocuments.moveContentDocumentToTrash.mockResolvedValue(
        errorResult(ERROR_CODE.DB_NOT_FOUND),
      );

      await expect(discard()).rejects.toThrow();
      expect(
        contentDocuments.deleteContentDocumentForever,
      ).not.toHaveBeenCalled();
    });
  });

  it('leaves a document that is not a page template alone', async () => {
    arrangeTemplate(mockLandingPageDocument({ _id: MOCK_TEMPLATE_ID }));

    await discard();

    expect(contentDocuments.moveContentDocumentToTrash).not.toHaveBeenCalled();
  });

  it('keeps a template another page uses', async () => {
    arrangeTemplate(MOCK_EMPTY_TEMPLATE, 1);

    await discard();

    expect(contentDocuments.moveContentDocumentToTrash).not.toHaveBeenCalled();
  });

  it('keeps a template with sections', async () => {
    arrangeTemplate({
      ...MOCK_EMPTY_TEMPLATE,
      [MODULES_FIELD]: [mockModuleMember(MOCK_CTA_MODULE_TYPE)],
    });

    await discard();

    expect(contentDocuments.moveContentDocumentToTrash).not.toHaveBeenCalled();
  });
});
