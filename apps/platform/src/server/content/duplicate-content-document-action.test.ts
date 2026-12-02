import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  CONTENT_DOCUMENT_LOG,
  CONTENT_DOCUMENT_REFUSAL,
} from '@platform/constants/content-list';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  mockLinkDocument,
  mockPersonDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME, NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { okResult } from '@shinefold/utils';

import { duplicateContentDocumentAction } from './duplicate-content-document-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireContentEditor: vi.fn(),
}));
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      saveContentDocumentDraft: vi.fn(),
    },
  },
}));

const MOCK_COPY_ID = 'copy-id';
const CONTEXT = mockEditorMembershipContext(mockReadyTenant());
const { getContentDocument, saveContentDocumentDraft: saveDraft } = vi.mocked(
  queries.contentDocuments,
);

const arrangeSource = (document: TContentDocument) => {
  getContentDocument.mockResolvedValueOnce({
    document,
    revision: 1,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  });
};

const duplicate = () =>
  duplicateContentDocumentAction(
    MOCK_TENANT_ID,
    CONTENT_SECTION.LINKS,
    MOCK_CONTENT_DOCUMENT_ID,
  );

const notFound = {
  outcome: ACTION_OUTCOME.REFUSED,
  reason: CONTENT_DOCUMENT_REFUSAL.NOT_FOUND,
};

describe(duplicateContentDocumentAction, () => {
  beforeEach(() => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
      MOCK_COPY_ID as ReturnType<typeof crypto.randomUUID>,
    );
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    saveDraft.mockResolvedValue(okResult({ revision: 1 }));
  });

  it('saves a draft copy of the current content under a new id', async () => {
    const source = mockLinkDocument();
    arrangeSource(source);

    const result = await duplicate();

    expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.DRAFT,
    );
    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant.id,
      { ...source, _id: MOCK_COPY_ID },
      undefined,
      CONTEXT.membership.userId,
    );
    expect(result).toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_COPY_ID,
    });
  });

  it('404s whoever the content gate turns away, before reading', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(duplicate()).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
    expect(getContentDocument).not.toHaveBeenCalled();
  });

  it('refuses a document that is gone', async () => {
    getContentDocument.mockResolvedValueOnce(undefined);

    await expect(duplicate()).resolves.toEqual(notFound);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a document of another section', async () => {
    arrangeSource(mockPersonDocument());

    await expect(duplicate()).resolves.toEqual(notFound);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('logs and reports a save that throws', async () => {
    arrangeSource(mockLinkDocument());
    saveDraft.mockRejectedValueOnce(new Error());

    await expect(duplicate()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_DOCUMENT_LOG.DUPLICATE_FAILED,
      expect.objectContaining({ documentId: MOCK_COPY_ID }),
    );
  });
});
