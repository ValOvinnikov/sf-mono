import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { MOCK_CONTENT_NOT_FOUND_RESULT } from '@platform/testing/content-editor/list-fixtures';
import { mockPageId } from '@platform/testing/content-editor/page-tree-fixtures';
import { mockEditorMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { rankSectionPages } from './rank-section-pages';
import { reorderSectionPagesAction } from './reorder-section-pages-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');
vi.mock('./rank-section-pages');

const CONTEXT = mockEditorMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const MOCK_INPUT = {
  parentId: mockPageId(),
  language: LOCALE_ISO_CODES.EN,
  pageIds: [mockPageId(), mockPageId()],
};

const reorder = () => reorderSectionPagesAction(MOCK_TENANT_ID, MOCK_INPUT);

describe(reorderSectionPagesAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    vi.mocked(rankSectionPages).mockResolvedValue(true);
  });

  it('ranks the section in the order given', async () => {
    await expect(reorder()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    expect(rankSectionPages).toHaveBeenCalledExactlyOnceWith({
      tenantId: MOCK_TENANT_ID,
      ...MOCK_INPUT,
    });
  });

  it('refuses a list that no longer matches the section', async () => {
    vi.mocked(rankSectionPages).mockResolvedValueOnce(false);

    await expect(reorder()).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
  });

  it('refuses the top level without touching it', async () => {
    await expect(
      reorderSectionPagesAction(MOCK_TENANT_ID, {
        ...MOCK_INPUT,
        parentId: null,
      } as never),
    ).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(rankSectionPages).not.toHaveBeenCalled();
  });

  it('refuses an empty list without touching the section', async () => {
    await expect(
      reorderSectionPagesAction(MOCK_TENANT_ID, { ...MOCK_INPUT, pageIds: [] }),
    ).resolves.toEqual(MOCK_CONTENT_NOT_FOUND_RESULT);
    expect(rankSectionPages).not.toHaveBeenCalled();
  });

  it('refuses a reorder on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(
        mockReadyTenant({
          id: MOCK_TENANT_ID,
          deprovisionedAt: MOCK_ARCHIVED_AT,
        }),
      ),
    );

    await expect(reorder()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED,
    });
    expect(rankSectionPages).not.toHaveBeenCalled();
  });

  it('logs and reports a failed write', async () => {
    vi.mocked(rankSectionPages).mockRejectedValueOnce(new Error());

    await expect(reorder()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PAGE_REORDER_FAILED,
      expect.objectContaining({ tenantId: MOCK_TENANT_ID }),
    );
  });
});
