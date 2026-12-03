import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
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

const MOCK_EDITOR_CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_SITE_DETAILS: TContentDocument = {
  _id: MOCK_CONTENT_DOCUMENT_ID,
  _type: CONTENT_SECTION_EDITORS[CONTENT_SECTION.SITE_DETAILS].types[0]!,
};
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
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_EDITOR_CONTEXT);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_SITE_DETAILS }),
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
      MOCK_EDITOR_CONTEXT.membership.userId,
    );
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
