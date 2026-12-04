import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import type { TEditableContentSection } from '@platform/constants/content-section-editors';
import { POST_FIELD } from '@platform/constants/post-editor';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { MOCK_DRAFT_SAVED } from '@platform/testing/content-editor/action-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  MOCK_PERSON_NAME,
  mockLinkDocument,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockCtaModuleDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockRedirectDocument } from '@platform/testing/content-editor/redirect-fixtures';
import {
  mockEditorMembershipContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { REDIRECT_IS_AUTOMATIC_FIELD } from '@shinefold/config/content-model';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';

import { saveContentDraftAction } from './save-content-draft-action';
import { settleSavedDraft } from './settle-saved-draft';
import { isStoredAutomaticRedirect } from './stored-automatic-redirect';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  findContentEditor: vi.fn(),
}));

vi.mock('./stored-automatic-redirect');
vi.mock('./settle-saved-draft');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      saveContentDocumentDraft: vi.fn(),
    },
  },
}));

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const MOCK_CONTEXT = mockMembershipContext(MOCK_TENANT);
const MOCK_DOCUMENT = mockLinkDocument();
const saveDraftFaker = createMockFaker(8415);
const MOCK_OTHER_DOCUMENT_ID = saveDraftFaker.string.uuid();
const MOCK_OTHER_TYPE = saveDraftFaker.lorem.word();
const MOCK_SAVED_AT = saveDraftFaker.date.past();
const MOCK_DISCARDED_REVISION = MOCK_NEXT_CONTENT_REVISION + 1;

const { getContentDocument, saveContentDocumentDraft } = vi.mocked(
  queries.contentDocuments,
);
const MOCK_SECTION = mockCtaModuleDocument({ _id: MOCK_CONTENT_DOCUMENT_ID });

const save = (
  document = MOCK_DOCUMENT,
  section: TEditableContentSection = CONTENT_SECTION.LINKS,
) =>
  saveContentDraftAction(MOCK_TENANT_ID, section, MOCK_CONTENT_DOCUMENT_ID, {
    document,
    revision: MOCK_CONTENT_REVISION,
  });

const saveRedirect = () =>
  save(mockRedirectDocument(), CONTENT_SECTION.REDIRECTS);

describe(saveContentDraftAction, () => {
  beforeEach(() => {
    vi.mocked(findContentEditor).mockResolvedValue(MOCK_CONTEXT);
    vi.mocked(settleSavedDraft).mockImplementation(async ({ revision }) => ({
      revision,
      matchesPublished: false,
    }));
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_DOCUMENT }),
    );
    saveContentDocumentDraft.mockResolvedValue(
      okResult({ revision: MOCK_NEXT_CONTENT_REVISION }),
    );
  });

  it('saves the draft as the editor at the revision it read', async () => {
    await expect(save()).resolves.toEqual(MOCK_DRAFT_SAVED);
    expect(saveContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_DOCUMENT,
      MOCK_CONTENT_REVISION,
      MOCK_CONTEXT.membership.userId,
      [],
    );
  });

  it('reports a draft matching its published copy at the discarding revision', async () => {
    vi.mocked(settleSavedDraft).mockResolvedValueOnce({
      revision: MOCK_DISCARDED_REVISION,
      matchesPublished: true,
    });

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: MOCK_DISCARDED_REVISION,
      matchesPublished: true,
    });
    expect(settleSavedDraft).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      documentId: MOCK_CONTENT_DOCUMENT_ID,
      revision: MOCK_NEXT_CONTENT_REVISION,
      userId: MOCK_CONTEXT.membership.userId,
    });
  });

  it('keeps the stored summary when a post is saved', async () => {
    const post = mockPostDocument();
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: post }),
    );

    await save(post, CONTENT_SECTION.POSTS);

    expect(saveContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      post,
      MOCK_CONTENT_REVISION,
      MOCK_CONTEXT.membership.userId,
      [POST_FIELD.SUMMARY],
    );
  });

  it('saves a section a page edits in place', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: MOCK_SECTION }),
    );

    await save(MOCK_SECTION, CONTENT_SECTION.PAGES);

    expect(saveContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_SECTION,
      MOCK_CONTENT_REVISION,
      MOCK_CONTEXT.membership.userId,
      [],
    );
  });

  it('refuses, and logs, an editor’s save of a redirect, before reading it', async () => {
    vi.mocked(findContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(MOCK_TENANT),
    );

    await expect(saveRedirect()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.OWNER_ONLY,
    });
    expect(logger.warn).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.SAVE_DRAFT_REFUSED,
      expect.objectContaining({
        reason: CONTENT_DRAFT_SAVE_REFUSAL.OWNER_ONLY,
      }),
    );
    expect(getContentDocument).not.toHaveBeenCalled();
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('refuses, and logs, a save by someone no longer allowed to edit', async () => {
    vi.mocked(findContentEditor).mockResolvedValueOnce(undefined);

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_ALLOWED,
    });
    expect(logger.warn).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.SAVE_DRAFT_REFUSED,
      expect.objectContaining({
        reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_ALLOWED,
      }),
    );
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it.each([
    ['another document', mockLinkDocument({ _id: MOCK_OTHER_DOCUMENT_ID })],
    [
      'a section in a section that edits none in place',
      mockCtaModuleDocument({ _id: MOCK_CONTENT_DOCUMENT_ID }),
    ],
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

  it.each([
    ['another type stored under its id', mockStoredContentDocument()],
    ['no stored document', undefined],
  ])('refuses a section with %s', async (_, stored) => {
    getContentDocument.mockResolvedValueOnce(stored);

    await expect(save(MOCK_SECTION, CONTENT_SECTION.PAGES)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
    });
    expect(saveContentDocumentDraft).not.toHaveBeenCalled();
  });

  it('refuses a save on an archived site', async () => {
    vi.mocked(findContentEditor).mockResolvedValueOnce(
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

  describe('for a redirect', () => {
    beforeEach(() => {
      getContentDocument.mockResolvedValue(
        mockStoredContentDocument({ document: mockRedirectDocument() }),
      );
    });

    it('keeps the stored automatic flag when a redirect is saved', async () => {
      await saveRedirect();

      expect(saveContentDocumentDraft).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        mockRedirectDocument(),
        MOCK_CONTENT_REVISION,
        MOCK_CONTEXT.membership.userId,
        [REDIRECT_IS_AUTOMATIC_FIELD],
      );
    });

    it('refuses, and logs, saving over a redirect the site made', async () => {
      vi.mocked(isStoredAutomaticRedirect).mockResolvedValueOnce(true);

      await expect(saveRedirect()).resolves.toEqual({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_DRAFT_SAVE_REFUSAL.READ_ONLY,
      });
      expect(isStoredAutomaticRedirect).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        CONTENT_SECTION.REDIRECTS,
        MOCK_CONTENT_DOCUMENT_ID,
      );
      expect(logger.warn).toHaveBeenCalledWith(
        CONTENT_EDITOR_LOG.SAVE_DRAFT_REFUSED,
        expect.objectContaining({
          reason: CONTENT_DRAFT_SAVE_REFUSAL.READ_ONLY,
        }),
      );
      expect(saveContentDocumentDraft).not.toHaveBeenCalled();
    });
  });

  it('says who saved last when the revision has moved', async () => {
    saveContentDocumentDraft.mockResolvedValueOnce(
      errorResult({
        revision: MOCK_NEXT_CONTENT_REVISION,
        updatedAt: MOCK_SAVED_AT,
        updatedByName: MOCK_PERSON_NAME,
      }),
    );

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
      values: {
        revision: MOCK_NEXT_CONTENT_REVISION,
        savedAt: MOCK_SAVED_AT.getTime(),
        savedBy: MOCK_PERSON_NAME,
      },
    });
  });

  it('refuses, and logs, a document that has left the live documents', async () => {
    saveContentDocumentDraft.mockResolvedValueOnce(errorResult(undefined));

    await expect(save()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
    });
    expect(logger.warn).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.SAVE_DRAFT_REFUSED,
      expect.objectContaining({ documentId: MOCK_CONTENT_DOCUMENT_ID }),
    );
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
