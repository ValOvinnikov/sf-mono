import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import {
  CONTENT_DOCUMENT_STATUS,
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockContentListRow } from '@platform/testing/content-editor/list-fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { createMockFaker } from '@platform/testing/mock-faker';
import {
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';

import { loadContentDraftAction } from './load-content-draft-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  findContentEditor: vi.fn(),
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
const NEXT_REVISION = MOCK_CONTENT_REVISION + 1;
const MOCK_UNKNOWN_SECTION = createMockFaker(8417).lorem.word();
const { getContentDocument, listContentDocumentRows } = vi.mocked(
  queries.contentDocuments,
);

const load = (section: string = CONTENT_SECTION.LINKS) =>
  loadContentDraftAction(MOCK_TENANT_ID, section, MOCK_CONTENT_DOCUMENT_ID);

describe(loadContentDraftAction, () => {
  beforeEach(() => {
    vi.mocked(findContentEditor).mockResolvedValue(
      mockMembershipContext(mockReadyTenant({ id: MOCK_TENANT_ID })),
    );
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({
        document: MOCK_DOCUMENT,
        revision: NEXT_REVISION,
      }),
    );
    listContentDocumentRows.mockResolvedValue([
      mockContentListRow({ hasDraft: true, hasPublished: false }),
    ]);
  });

  it('loads the stored draft with its latest revision', async () => {
    await expect(load()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      loaded: {
        document: MOCK_DOCUMENT,
        revision: NEXT_REVISION,
        status: CONTENT_DOCUMENT_STATUS.DRAFT,
      },
    });
  });

  it('refuses someone no longer allowed to edit', async () => {
    vi.mocked(findContentEditor).mockResolvedValueOnce(undefined);

    await expect(load()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
    });
    expect(getContentDocument).not.toHaveBeenCalled();
  });

  it('refuses a section that has no editor', async () => {
    await expect(load(MOCK_UNKNOWN_SECTION)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
    });
  });

  it('refuses a document no longer in the section', async () => {
    listContentDocumentRows.mockResolvedValueOnce([]);

    await expect(load()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
    });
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
