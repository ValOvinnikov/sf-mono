import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { arrangeNewDocumentSave } from '@platform/testing/content-editor/arrange-new-document-save';
import {
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_NEW_DOCUMENT_ID,
} from '@platform/testing/content-editor/list-fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { SECTION_NAVIGATION_FIELD } from '@shinefold/config/content-model';
import { queries } from '@shinefold/db';

import { createGuideAction } from './create-guide-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context');
vi.mock('@platform/utils/logger/logger');
vi.mock('./kind-template');
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { saveContentDocumentDraft: vi.fn() } },
}));

const CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);

const saveDraft = vi.mocked(queries.contentDocuments.saveContentDocumentDraft);

describe(createGuideAction, () => {
  beforeEach(() => {
    arrangeNewDocumentSave(CONTEXT);
  });

  it('saves a new page draft with its sidebar on', async () => {
    await expect(createGuideAction(MOCK_TENANT_ID)).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      expect.objectContaining({
        _id: MOCK_NEW_DOCUMENT_ID,
        _type: ADDED_PAGE_TYPE,
        [SECTION_NAVIGATION_FIELD]: true,
      }),
      undefined,
      CONTEXT.membership.userId,
    );
  });

  it('refuses a tenant id that is not one', async () => {
    await expect(createGuideAction('')).resolves.toEqual(
      MOCK_CONTENT_NOT_FOUND_RESULT,
    );
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a guide on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({
          id: MOCK_TENANT_ID,
          deprovisionedAt: MOCK_ARCHIVED_AT,
        }),
      ),
    );

    await expect(createGuideAction(MOCK_TENANT_ID)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
    });
    expect(saveDraft).not.toHaveBeenCalled();
  });
});
