import {
  CONTENT_EDITOR_LOG,
  CONTENT_SECTION,
} from '@platform/constants/content-editor';
import {
  CONTENT_ACTION,
  type TContentAction,
} from '@platform/constants/content-permissions';
import { CONTENT_REVERT_REFUSAL } from '@platform/constants/content-revert';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
  MOCK_PERSON_NAME,
  MOCK_STORED_AT,
  mockLinkDocument,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import {
  mockEditorMembershipContext,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { errorResult, okResult } from '@shinefold/utils';

import { runContentRevert } from './run-content-revert';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { getContentDocument: vi.fn() } },
}));

const MOCK_EDITOR_CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_LINK = mockLinkDocument();
const { getContentDocument } = vi.mocked(queries.contentDocuments);
const revert = vi.fn();

type TRunOptions = {
  section?: string;
  revision?: number;
  action?: TContentAction;
  canRevert?: (type: string) => boolean;
};

const run = ({
  section = CONTENT_SECTION.LINKS,
  revision = MOCK_CONTENT_REVISION,
  action = CONTENT_ACTION.UNPUBLISH,
  canRevert = (type) => type === MOCK_LINK._type,
}: TRunOptions = {}) =>
  runContentRevert({
    tenantId: MOCK_TENANT_ID,
    section,
    documentId: MOCK_CONTENT_DOCUMENT_ID,
    input: { revision },
    failureEvent: CONTENT_EDITOR_LOG.UNPUBLISH_FAILED,
    action,
    canRevert,
    revert,
  });

describe(runContentRevert, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_EDITOR_CONTEXT);
    getContentDocument.mockResolvedValue(
      mockStoredContentDocument({ document: MOCK_LINK }),
    );
    revert.mockResolvedValue(
      okResult({ revision: MOCK_NEXT_CONTENT_REVISION }),
    );
  });

  it('reverts as the editor at the revision the editor read', async () => {
    await expect(run()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      revision: MOCK_NEXT_CONTENT_REVISION,
    });
    expect(getContentDocument).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.DRAFT,
    );
    expect(revert).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      documentId: MOCK_CONTENT_DOCUMENT_ID,
      revision: MOCK_CONTENT_REVISION,
      userId: MOCK_EDITOR_CONTEXT.membership.userId,
    });
  });

  it('refuses on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({
          id: MOCK_TENANT_ID,
          deprovisionedAt: MOCK_ARCHIVED_AT,
        }),
      ),
    );

    await expect(run()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_REVERT_REFUSAL.ARCHIVED,
    });
    expect(revert).not.toHaveBeenCalled();
  });

  it.each([
    ['an unknown section', { section: MOCK_PERSON_NAME }],
    ['a revision that is not a count', { revision: -1 }],
    ['a document outside the section', { section: CONTENT_SECTION.POSTS }],
  ])('refuses %s as not found', async (_case, options) => {
    await expect(run(options)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_REVERT_REFUSAL.NOT_FOUND,
    });
    expect(revert).not.toHaveBeenCalled();
  });

  it('refuses a missing document as not found', async () => {
    getContentDocument.mockResolvedValueOnce(undefined);

    await expect(run()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_REVERT_REFUSAL.NOT_FOUND,
    });
  });

  it('refuses a type that is always published', async () => {
    await expect(run({ canRevert: () => false })).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_REVERT_REFUSAL.ALWAYS_PUBLISHED,
    });
    expect(revert).not.toHaveBeenCalled();
  });

  describe('for a page', () => {
    beforeEach(() => {
      getContentDocument.mockResolvedValue(
        mockStoredContentDocument({ document: mockLandingPageDocument() }),
      );
    });

    it('refuses an editor’s unpublish', async () => {
      await expect(
        run({ section: CONTENT_SECTION.PAGES, canRevert: () => true }),
      ).resolves.toEqual({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: CONTENT_REVERT_REFUSAL.OWNER_ONLY,
      });
      expect(revert).not.toHaveBeenCalled();
    });

    it('lets an editor discard its changes', async () => {
      await run({
        section: CONTENT_SECTION.PAGES,
        action: CONTENT_ACTION.DISCARD,
        canRevert: () => true,
      });

      expect(revert).toHaveBeenCalledOnce();
    });

    it('lets the owner unpublish it', async () => {
      vi.mocked(requireContentEditor).mockResolvedValueOnce(
        mockMembershipContext(MOCK_EDITOR_CONTEXT.tenant),
      );

      await run({ section: CONTENT_SECTION.PAGES, canRevert: () => true });

      expect(revert).toHaveBeenCalledOnce();
    });
  });

  it('lets an editor unpublish a post', async () => {
    getContentDocument.mockResolvedValueOnce(
      mockStoredContentDocument({ document: mockPostDocument() }),
    );

    await run({ section: CONTENT_SECTION.POSTS, canRevert: () => true });

    expect(revert).toHaveBeenCalledOnce();
  });

  it('says who saved last when the revision has moved', async () => {
    revert.mockResolvedValueOnce(
      errorResult({
        revision: MOCK_NEXT_CONTENT_REVISION,
        updatedAt: MOCK_STORED_AT,
        updatedByName: MOCK_PERSON_NAME,
      }),
    );

    await expect(run()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_REVERT_REFUSAL.CHANGED_ELSEWHERE,
      values: {
        revision: MOCK_NEXT_CONTENT_REVISION,
        savedAt: MOCK_STORED_AT.getTime(),
        savedBy: MOCK_PERSON_NAME,
      },
    });
  });

  it('refuses as not found when there is nothing to revert', async () => {
    revert.mockResolvedValueOnce(errorResult(undefined));

    await expect(run()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_REVERT_REFUSAL.NOT_FOUND,
    });
  });

  it('logs a failed write and reports a server error', async () => {
    const error = new Error(MOCK_PERSON_NAME);
    revert.mockRejectedValueOnce(error);

    await expect(run()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.UNPUBLISH_FAILED,
      {
        tenantId: MOCK_TENANT_ID,
        documentId: MOCK_CONTENT_DOCUMENT_ID,
        ...toLoggableError(error),
      },
    );
  });
});
