import { CONTENT_DOCUMENT_LOG } from '@platform/constants/content-list';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_CONTENT_OWNER_ONLY_RESULT,
} from '@platform/testing/content-editor/list-fixtures';
import { MOCK_LANDING_TEMPLATE_TYPE } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockEditorMembershipContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { TITLE_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { renameTemplateAction } from './rename-template-action';
import { settleSavedDraft } from './settle-saved-draft';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('./settle-saved-draft');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      saveContentDocumentDraft: vi.fn(),
    },
  },
}));

const renameFaker = createMockFaker(89932);
const MOCK_NEW_TITLE = renameFaker.lorem.words(2);
const CONTEXT = mockMembershipContext(mockReadyTenant());
const MOCK_TEMPLATE = {
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: MOCK_LANDING_TEMPLATE_TYPE,
  [TITLE_FIELD]: renameFaker.lorem.words(3),
};
const { getContentDocument, saveContentDocumentDraft: saveDraft } = vi.mocked(
  queries.contentDocuments,
);

const rename = (title = MOCK_NEW_TITLE) =>
  renameTemplateAction(MOCK_TENANT_ID, MOCK_CONTENT_DOCUMENT_ID, title);

describe(renameTemplateAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_TEMPLATE }),
    );
    saveDraft.mockResolvedValue(
      okResult({ revision: MOCK_NEXT_CONTENT_REVISION }),
    );
  });

  it('saves the draft under its new name and settles it', async () => {
    await expect(rename()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      { ...MOCK_TEMPLATE, [TITLE_FIELD]: MOCK_NEW_TITLE },
      MOCK_CONTENT_REVISION,
      CONTEXT.membership.userId,
    );
    expect(settleSavedDraft).toHaveBeenCalledExactlyOnceWith({
      tenantId: CONTEXT.tenant.id,
      documentId: MOCK_CONTENT_DOCUMENT_ID,
      revision: MOCK_NEXT_CONTENT_REVISION,
      userId: CONTEXT.membership.userId,
    });
  });

  it('refuses an editor', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(CONTEXT.tenant),
    );

    await expect(rename()).resolves.toEqual(MOCK_CONTENT_OWNER_ONLY_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a blank name before reading', async () => {
    await expect(rename(' ')).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(getContentDocument).not.toHaveBeenCalled();
  });

  it.each([
    { case: 'a template that is gone', entry: undefined },
    {
      case: 'a document that is not a template',
      entry: mockStoredContentDocument({ document: mockLinkDocument() }),
    },
  ])('refuses $case', async ({ entry }) => {
    getContentDocument.mockResolvedValueOnce(entry);

    await expect(rename()).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a save another change overtook', async () => {
    saveDraft.mockResolvedValueOnce(errorResult());

    await expect(rename()).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(settleSavedDraft).not.toHaveBeenCalled();
  });

  it('logs and reports a save that throws', async () => {
    saveDraft.mockRejectedValueOnce(new Error());

    await expect(rename()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_DOCUMENT_LOG.RENAME_FAILED,
      expect.objectContaining({
        tenantId: CONTEXT.tenant.id,
        documentId: MOCK_CONTENT_DOCUMENT_ID,
      }),
    );
  });
});
