import {
  CONTENT_DRAFT_SAVE_REFUSAL,
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_PERSON_NAME,
  mockLinkDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import { createMockFaker } from '@platform/testing/mock-faker';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { saveContentDraftAction } from './save-content-draft-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  requireContentEditor: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { saveContentDocumentDraft: vi.fn() } },
}));

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const MOCK_CONTEXT = mockMembershipContext(MOCK_TENANT);
const MOCK_DOCUMENT = mockLinkDocument();
const saveDraftFaker = createMockFaker(8415);
const MOCK_OTHER_DOCUMENT_ID = saveDraftFaker.string.uuid();
const MOCK_OTHER_TYPE = saveDraftFaker.lorem.word();
const MOCK_SAVED_AT = saveDraftFaker.date.past();
const NEXT_REVISION = MOCK_CONTENT_REVISION + 1;

const { saveContentDocumentDraft } = vi.mocked(queries.contentDocuments);

const save = (document = MOCK_DOCUMENT) =>
  saveContentDraftAction(
    MOCK_TENANT_ID,
    CONTENT_SECTION.LINKS,
    MOCK_CONTENT_DOCUMENT_ID,
    { document, revision: MOCK_CONTENT_REVISION },
  );

describe(saveContentDraftAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_CONTEXT);
    saveContentDocumentDraft.mockResolvedValue(
      okResult({ revision: NEXT_REVISION }),
    );
  });

  it('saves the draft as the editor at the revision it read', async () => {
    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: NEXT_REVISION,
    });
    expect(saveContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_DOCUMENT,
      MOCK_CONTENT_REVISION,
      MOCK_CONTEXT.membership.userId,
    );
  });

  it.each([
    ['another document', mockLinkDocument({ _id: MOCK_OTHER_DOCUMENT_ID })],
    [
      'a type outside the section',
      mockLinkDocument({ _type: MOCK_OTHER_TYPE }),
    ],
  ])('refuses %s', async (_, document) => {
    await expect(save(document)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
    });
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('refuses a save on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockMembershipContext(
        mockReadyTenant({
          id: MOCK_TENANT_ID,
          deprovisionedAt: MOCK_ARCHIVED_AT,
        }),
      ),
    );

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.ARCHIVED,
    });
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('says who saved last when the revision has moved', async () => {
    saveContentDocumentDraft.mockResolvedValueOnce(
      errorResult({
        revision: NEXT_REVISION,
        updatedAt: MOCK_SAVED_AT,
        updatedByName: MOCK_PERSON_NAME,
      }),
    );

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
      values: {
        revision: NEXT_REVISION,
        savedAt: MOCK_SAVED_AT.getTime(),
        savedBy: MOCK_PERSON_NAME,
      },
    });
  });

  it('refuses a document that has left the live documents', async () => {
    saveContentDocumentDraft.mockResolvedValueOnce(errorResult(undefined));

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
    });
  });

  it('logs a failed write and reports a server error', async () => {
    saveContentDocumentDraft.mockRejectedValueOnce(new Error());

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.SAVE_DRAFT_FAILED,
      expect.objectContaining({ documentId: MOCK_CONTENT_DOCUMENT_ID }),
    );
  });
});
