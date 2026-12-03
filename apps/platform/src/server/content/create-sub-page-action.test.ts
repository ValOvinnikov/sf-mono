import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { ADDED_PAGE_TYPE } from '@platform/constants/page-tree';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_CONTENT_NOT_FOUND_RESULT,
  MOCK_NEW_DOCUMENT_ID,
} from '@platform/testing/content-editor/list-fixtures';
import { mockPageTreeRow } from '@platform/testing/content-editor/page-tree-fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import {
  LANDING_PARENT_FIELD,
  LANGUAGE_FIELD,
} from '@shinefold/config/content-model';
import { reference } from '@shinefold/config/starter-content/starter-fields';
import { queries } from '@shinefold/db';
import { okResult } from '@shinefold/utils';

import { loadAddedPageForest } from './added-page-forest';
import { createSubPageAction } from './create-sub-page-action';
import { rankAfterWrite } from './rank-section-pages';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content-editor/build-content-model-context', () => ({
  buildContentModelContext: vi.fn(async () => MOCK_CONTENT_MODEL_CONTEXT),
}));
vi.mock('@platform/utils/logger/logger');
vi.mock('./added-page-forest', () => ({ loadAddedPageForest: vi.fn() }));
vi.mock('./rank-section-pages');
vi.mock('./kind-template', () => ({
  withKindTemplate: vi.fn(
    async (_tenantId: string, document: unknown) => document,
  ),
}));
vi.mock('@shinefold/db', () => ({
  queries: { contentDocuments: { saveContentDocumentDraft: vi.fn() } },
}));

const CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_SIBLING = mockPageTreeRow();
const MOCK_PARENT = mockPageTreeRow({
  language: LOCALE_ISO_CODES.DE,
  children: [MOCK_SIBLING],
});
const MOCK_DEEPEST = mockPageTreeRow();
const MOCK_MIDDLE = mockPageTreeRow({ children: [MOCK_DEEPEST] });
const MOCK_TOP = mockPageTreeRow({ children: [MOCK_MIDDLE] });

const saveDraft = vi.mocked(queries.contentDocuments.saveContentDocumentDraft);

describe(createSubPageAction, () => {
  beforeEach(() => {
    vi.spyOn(crypto, 'randomUUID').mockReturnValue(
      MOCK_NEW_DOCUMENT_ID as ReturnType<typeof crypto.randomUUID>,
    );
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    vi.mocked(loadAddedPageForest).mockResolvedValue([MOCK_PARENT, MOCK_TOP]);
    saveDraft.mockResolvedValue(okResult({ revision: 1 }));
  });

  it('saves a new page under the parent in its language, ranked last', async () => {
    await expect(
      createSubPageAction(MOCK_TENANT_ID, MOCK_PARENT.id),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      id: MOCK_NEW_DOCUMENT_ID,
    });
    expect(saveDraft).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      expect.objectContaining({
        _id: MOCK_NEW_DOCUMENT_ID,
        _type: ADDED_PAGE_TYPE,
        [LANGUAGE_FIELD]: LOCALE_ISO_CODES.DE,
        [LANDING_PARENT_FIELD]: reference(MOCK_PARENT.id),
      }),
      undefined,
      CONTEXT.membership.userId,
    );
    expect(rankAfterWrite).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      parentId: MOCK_PARENT.id,
      language: LOCALE_ISO_CODES.DE,
      pageIds: [MOCK_SIBLING.id, MOCK_NEW_DOCUMENT_ID],
    });
  });

  it.each([
    ['a parent that is gone', 'missing'],
    ['a parent at the deepest level', MOCK_DEEPEST.id],
  ])('refuses %s', async (_, parentId) => {
    await expect(
      createSubPageAction(MOCK_TENANT_ID, parentId),
    ).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(saveDraft).not.toHaveBeenCalled();
  });

  it('refuses a sub-page on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({
          id: MOCK_TENANT_ID,
          deprovisionedAt: MOCK_ARCHIVED_AT,
        }),
      ),
    );

    await expect(
      createSubPageAction(MOCK_TENANT_ID, MOCK_PARENT.id),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
    });
    expect(saveDraft).not.toHaveBeenCalled();
  });
});
