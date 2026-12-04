import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { CONTENT_REVERT_REFUSAL } from '@platform/constants/content-revert';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  mockSiteDetailsDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import {
  mockEditorMembershipContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { okResult } from '@shinefold/utils';

import { discardContentChangesAction } from './discard-content-changes-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      discardContentDocumentDraft: vi.fn(),
    },
  },
}));

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const MOCK_OWNER_CONTEXT = mockMembershipContext(MOCK_TENANT);
const { getContentDocument, discardContentDocumentDraft } = vi.mocked(
  queries.contentDocuments,
);

const discard = () =>
  discardContentChangesAction(
    MOCK_TENANT_ID,
    CONTENT_SECTION.SITE_DETAILS,
    MOCK_CONTENT_DOCUMENT_ID,
    { revision: MOCK_CONTENT_REVISION },
  );

describe(discardContentChangesAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_OWNER_CONTEXT);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: mockSiteDetailsDocument() }),
    );
    discardContentDocumentDraft.mockResolvedValue(
      okResult({ revision: MOCK_NEXT_CONTENT_REVISION }),
    );
  });

  it('discards the draft of a document that exists once', async () => {
    await expect(discard()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: MOCK_NEXT_CONTENT_REVISION,
    });
    expect(discardContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      MOCK_CONTENT_REVISION,
      MOCK_OWNER_CONTEXT.membership.userId,
    );
  });

  it('refuses an editor’s discard of the site details', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(MOCK_TENANT),
    );

    await expect(discard()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_REVERT_REFUSAL.OWNER_ONLY,
    });
    expect(discardContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('logs a failed discard under its own event', async () => {
    const error = new Error();
    discardContentDocumentDraft.mockRejectedValueOnce(error);

    await discard();

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.DISCARD_DRAFT_FAILED,
      {
        tenantId: MOCK_TENANT_ID,
        documentId: MOCK_CONTENT_DOCUMENT_ID,
        ...toLoggableError(error),
      },
    );
  });
});
