import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  mockLinkDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { errorResult, okResult } from '@shinefold/utils';

import { settleSavedDraft } from './discard-draft-matching-published';

vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      discardContentDocumentDraft: vi.fn(),
    },
  },
}));

const discardFaker = createMockFaker(8816);
const MOCK_USER_ID = discardFaker.string.uuid();
const MOCK_PUBLISHED = mockLinkDocument();
const MOCK_EDITED = mockLinkDocument({ title: discardFaker.lorem.words() });
const SAVED_DRAFT = {
  tenantId: MOCK_TENANT_ID,
  documentId: MOCK_CONTENT_DOCUMENT_ID,
  revision: MOCK_CONTENT_REVISION,
  userId: MOCK_USER_ID,
};

const MOCK_KEPT = { revision: MOCK_CONTENT_REVISION, matchesPublished: false };

const { getContentDocument, discardContentDocumentDraft } = vi.mocked(
  queries.contentDocuments,
);

const storeCopies = (copies: Partial<Record<TContentCopy, TContentDocument>>) =>
  getContentDocument.mockImplementation(async (_tenantId, _id, copy) => {
    const document = copies[copy];

    return document && mockStoredContentDocument({ document });
  });

beforeEach(() => {
  discardContentDocumentDraft.mockResolvedValue(
    okResult({ revision: MOCK_NEXT_CONTENT_REVISION }),
  );
});

describe(settleSavedDraft, () => {
  it('discards a draft equal to the published copy and settles at the new revision', async () => {
    storeCopies({
      [CONTENT_COPY.DRAFT]: { ...MOCK_PUBLISHED },
      [CONTENT_COPY.PUBLISHED]: MOCK_PUBLISHED,
    });

    await expect(settleSavedDraft(SAVED_DRAFT)).resolves.toEqual({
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

  it('keeps a draft that differs from the published copy', async () => {
    storeCopies({
      [CONTENT_COPY.DRAFT]: MOCK_EDITED,
      [CONTENT_COPY.PUBLISHED]: MOCK_PUBLISHED,
    });

    await expect(settleSavedDraft(SAVED_DRAFT)).resolves.toEqual(MOCK_KEPT);
    expect(discardContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('keeps the draft of a document never published', async () => {
    storeCopies({ [CONTENT_COPY.DRAFT]: MOCK_PUBLISHED });

    await expect(settleSavedDraft(SAVED_DRAFT)).resolves.toEqual(MOCK_KEPT);
    expect(discardContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('keeps the save when another one moved the document on first', async () => {
    storeCopies({
      [CONTENT_COPY.DRAFT]: MOCK_PUBLISHED,
      [CONTENT_COPY.PUBLISHED]: MOCK_PUBLISHED,
    });
    discardContentDocumentDraft.mockResolvedValueOnce(errorResult(undefined));

    await expect(settleSavedDraft(SAVED_DRAFT)).resolves.toEqual(MOCK_KEPT);
  });
});
