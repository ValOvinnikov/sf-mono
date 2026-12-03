import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_EDITOR_LOG,
} from '@platform/constants/content-editor';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { loadReferencedDocuments } from '@platform/server/content-editor/load-referenced-documents';
import { MOCK_DRAFT_NOT_FOUND } from '@platform/testing/content-editor/editor-view-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_LINK_TYPE_NAME,
  MOCK_NEXT_CONTENT_REVISION,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import { mockReferenceCandidate } from '@platform/testing/content-editor/reference-fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';

import { reloadContentDocument } from './reload-content-document';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  findContentEditor: vi.fn(),
}));

vi.mock('@platform/server/content-editor/load-referenced-documents', () => ({
  loadReferencedDocuments: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      listContentDocumentRows: vi.fn(),
    },
  },
}));

const MOCK_DOCUMENT = mockLinkDocument();
const MOCK_CANDIDATE = mockReferenceCandidate();
const MOCK_REFERENCED_DOCUMENTS = { [MOCK_CANDIDATE.id]: MOCK_CANDIDATE };
const { getContentDocument, listContentDocumentRows } = vi.mocked(
  queries.contentDocuments,
);

const load = () =>
  reloadContentDocument(
    MOCK_TENANT_ID,
    [MOCK_LINK_TYPE_NAME],
    MOCK_CONTENT_DOCUMENT_ID,
  );

describe(reloadContentDocument, () => {
  beforeEach(() => {
    vi.mocked(findContentEditor).mockResolvedValue(
      mockMembershipContext(mockReadyTenant({ id: MOCK_TENANT_ID })),
    );
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({
        document: MOCK_DOCUMENT,
        revision: MOCK_NEXT_CONTENT_REVISION,
      }),
    );
    listContentDocumentRows.mockResolvedValue([
      mockContentListRow({ hasDraft: true, hasPublished: false }),
    ]);
    vi.mocked(loadReferencedDocuments).mockResolvedValue(
      MOCK_REFERENCED_DOCUMENTS,
    );
  });

  it('loads the stored draft with its latest revision and what it points to', async () => {
    await expect(load()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      loaded: {
        document: MOCK_DOCUMENT,
        revision: MOCK_NEXT_CONTENT_REVISION,
        status: CONTENT_DOCUMENT_STATUS.DRAFT,
      },
      referencedDocuments: MOCK_REFERENCED_DOCUMENTS,
    });
  });

  it('refuses someone no longer allowed to edit', async () => {
    vi.mocked(findContentEditor).mockResolvedValueOnce(undefined);

    await expect(load()).resolves.toEqual(MOCK_DRAFT_NOT_FOUND);
    expect(getContentDocument).not.toHaveBeenCalled();
  });

  it('refuses a document no longer of the types asked for', async () => {
    listContentDocumentRows.mockResolvedValueOnce([]);

    await expect(load()).resolves.toEqual(MOCK_DRAFT_NOT_FOUND);
  });

  it('logs and reports a store that fails', async () => {
    getContentDocument.mockRejectedValueOnce(new Error());

    await expect(load()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.LOAD_DRAFT_FAILED,
      expect.objectContaining({ documentId: MOCK_CONTENT_DOCUMENT_ID }),
    );
  });
});
