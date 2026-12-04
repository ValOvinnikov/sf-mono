import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { MOCK_PERSON_NAME } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_PAGE_REVISION,
  mockPageTreeRow,
} from '@platform/testing/content-editor/page-tree-fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import {
  LANDING_PARENT_FIELD,
  ORDER_RANK_FIELD,
} from '@shinefold/config/content-model';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { errorResult, okResult } from '@shinefold/utils';

import { loadAddedPageForest } from './added-page-forest';
import { movePageAction } from './move-page-action';
import { rankAfterWrite } from './rank-section-pages';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('./added-page-forest', () => ({ loadAddedPageForest: vi.fn() }));
vi.mock('./rank-section-pages');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: {
      getContentDocument: vi.fn(),
      saveContentDocumentDraft: vi.fn(),
    },
  },
}));

const CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_PAGE = mockPageTreeRow();
const MOCK_EXISTING_CHILD = mockPageTreeRow();
const MOCK_PARENT = mockPageTreeRow({ children: [MOCK_EXISTING_CHILD] });
const MOCK_OLD_PARENT_ID = mockPageTreeRow().id;
const MOCK_DOCUMENT = {
  _id: MOCK_PAGE.id,
  _type: ADDED_PAGE_TYPE,
  [LANDING_PARENT_FIELD]: reference(MOCK_OLD_PARENT_ID),
  [ORDER_RANK_FIELD]: '0|a',
};
const MOCK_SAVED_AT = new Date(0);

const { getContentDocument, saveContentDocumentDraft: saveDraft } = vi.mocked(
  queries.contentDocuments,
);

const move = (parentId: string | null = MOCK_PARENT.id) =>
  movePageAction(MOCK_TENANT_ID, {
    pageId: MOCK_PAGE.id,
    parentId,
    revision: MOCK_PAGE_REVISION,
  });

describe(movePageAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    vi.mocked(loadAddedPageForest).mockResolvedValue([MOCK_PARENT, MOCK_PAGE]);
    getContentDocument.mockResolvedValue({
      document: MOCK_DOCUMENT,
      revision: MOCK_PAGE_REVISION,
      createdAt: MOCK_SAVED_AT,
      updatedAt: MOCK_SAVED_AT,
    });
    saveDraft.mockResolvedValue(okResult({ revision: MOCK_PAGE_REVISION + 1 }));
  });

  it('saves the new parent and ranks the page after its new siblings', async () => {
    await expect(move()).resolves.toEqual({ outcome: ACTION_OUTCOME.SUCCESS });
    expect(loadAddedPageForest).toHaveBeenCalledExactlyOnceWith(
      CONTEXT.tenant,
      MOCK_PAGE.id,
    );
    expect(getContentDocument).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_PAGE.id,
      CONTENT_COPY.DRAFT,
    );
    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      {
        _id: MOCK_PAGE.id,
        _type: ADDED_PAGE_TYPE,
        [LANDING_PARENT_FIELD]: reference(MOCK_PARENT.id),
      },
      MOCK_PAGE_REVISION,
      CONTEXT.membership.userId,
    );
    expect(rankAfterWrite).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      parentId: MOCK_PARENT.id,
      language: MOCK_PAGE.language,
      pageIds: [MOCK_EXISTING_CHILD.id, MOCK_PAGE.id],
    });
  });

  it('drops the parent and the rank when moving to the top level', async () => {
    await move(null);

    expect(saveDraft).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      { _id: MOCK_PAGE.id, _type: ADDED_PAGE_TYPE },
      MOCK_PAGE_REVISION,
      CONTEXT.membership.userId,
    );
    expect(rankAfterWrite).not.toHaveBeenCalled();
  });

  it('refuses a placement the tree does not allow', async () => {
    await expect(
      movePageAction(MOCK_TENANT_ID, {
        pageId: MOCK_PARENT.id,
        parentId: MOCK_EXISTING_CHILD.id,
        revision: MOCK_PAGE_REVISION,
      }),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.NOT_FOUND,
    });
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a move on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({
          id: MOCK_TENANT_ID,
          deprovisionedAt: MOCK_ARCHIVED_AT,
        }),
      ),
    );

    await expect(move()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.ARCHIVED,
    });
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('says who saved last when the page changed elsewhere', async () => {
    saveDraft.mockResolvedValueOnce(
      errorResult({
        revision: MOCK_PAGE_REVISION + 1,
        updatedAt: MOCK_SAVED_AT,
        updatedByName: MOCK_PERSON_NAME,
      }),
    );

    await expect(move()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE,
      values: {
        revision: MOCK_PAGE_REVISION + 1,
        savedAt: MOCK_SAVED_AT.getTime(),
        savedBy: MOCK_PERSON_NAME,
      },
    });
    expect(rankAfterWrite).not.toHaveBeenCalled();
  });

  it('logs and reports a failed write', async () => {
    saveDraft.mockRejectedValueOnce(new Error());

    await expect(move()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PAGE_MOVE_FAILED,
      expect.objectContaining({ documentId: MOCK_PAGE.id }),
    );
  });
});
