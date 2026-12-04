import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { settleSavedDraft } from './discard-draft-matching-published';

vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      contentDraftMatchesPublished: vi.fn(),
      discardContentDocumentDraft: vi.fn(),
    },
  },
}));

const discardFaker = createMockFaker(8816);
const MOCK_USER_ID = discardFaker.string.uuid();
const MOCK_SAVED_DRAFT = {
  tenantId: MOCK_TENANT_ID,
  documentId: MOCK_CONTENT_DOCUMENT_ID,
  revision: MOCK_CONTENT_REVISION,
  userId: MOCK_USER_ID,
};
const MOCK_KEPT = { revision: MOCK_CONTENT_REVISION, matchesPublished: false };

const { contentDraftMatchesPublished, discardContentDocumentDraft } = vi.mocked(
  queries.contentDocuments,
);

beforeEach(() => {
  contentDraftMatchesPublished.mockResolvedValue(true);
  discardContentDocumentDraft.mockResolvedValue(
    okResult({ revision: MOCK_NEXT_CONTENT_REVISION }),
  );
});

describe(settleSavedDraft, () => {
  it('discards a draft equal to the published copy and settles at the new revision', async () => {
    await expect(settleSavedDraft(MOCK_SAVED_DRAFT)).resolves.toEqual({
      revision: MOCK_NEXT_CONTENT_REVISION,
      matchesPublished: true,
    });
    expect(discardContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      MOCK_CONTENT_REVISION,
      MOCK_USER_ID,
    );
  });

  it('keeps a draft that does not match the published copy', async () => {
    contentDraftMatchesPublished.mockResolvedValueOnce(false);

    await expect(settleSavedDraft(MOCK_SAVED_DRAFT)).resolves.toEqual(
      MOCK_KEPT,
    );
    expect(discardContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('keeps the save when another one moved the document on first', async () => {
    discardContentDocumentDraft.mockResolvedValueOnce(errorResult(undefined));

    await expect(settleSavedDraft(MOCK_SAVED_DRAFT)).resolves.toEqual(
      MOCK_KEPT,
    );
  });

  it('keeps the save and logs when the discard throws', async () => {
    discardContentDocumentDraft.mockRejectedValueOnce(new Error());

    await expect(settleSavedDraft(MOCK_SAVED_DRAFT)).resolves.toEqual(
      MOCK_KEPT,
    );
    expect(logger.error).toHaveBeenCalledOnce();
  });
});
