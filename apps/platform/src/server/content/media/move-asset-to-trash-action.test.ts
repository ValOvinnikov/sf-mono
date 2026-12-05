import { MEDIA_LOG, MEDIA_TRASH_REFUSAL } from '@platform/constants/media';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { recordContentAuditEvent } from '@platform/server/content/record-content-audit-event';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME, AUDIT_ACTION } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { MOCK_CONTENT_ASSET_ID } from '@shinefold/db/testing/content-assets/fixtures';
import { errorResult, okResult } from '@shinefold/utils';

import { moveAssetToTrashAction } from './move-asset-to-trash-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/content/record-content-audit-event');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db', () => ({
  queries: { contentAssets: { moveContentAssetToTrash: vi.fn() } },
}));

const CONTEXT = mockContentEditorContext();
const MOCK_USE_COUNT = 3;

const { moveContentAssetToTrash } = vi.mocked(queries.contentAssets);

const moveToTrash = () =>
  moveAssetToTrashAction(MOCK_TENANT_ID, MOCK_CONTENT_ASSET_ID);

describe(moveAssetToTrashAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(CONTEXT);
    moveContentAssetToTrash.mockResolvedValue(okResult(undefined));
  });

  it('moves an unused image to the trash as the signed-in editor', async () => {
    await expect(moveToTrash()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    expect(requireContentEditor).toHaveBeenCalledWith(MOCK_TENANT_ID);
    expect(moveContentAssetToTrash).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_ASSET_ID,
      CONTEXT.membership.userId,
    );
  });

  it('records the move in the audit log', async () => {
    await moveToTrash();

    expect(recordContentAuditEvent).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      AUDIT_ACTION.CONTENT_TRASHED,
      { assetId: MOCK_CONTENT_ASSET_ID },
    );
  });

  it('refuses an image in use, with how many documents use it', async () => {
    moveContentAssetToTrash.mockResolvedValueOnce(
      errorResult({
        reason: MEDIA_TRASH_REFUSAL.IN_USE,
        useCount: MOCK_USE_COUNT,
      }),
    );

    await expect(moveToTrash()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MEDIA_TRASH_REFUSAL.IN_USE,
      values: { count: MOCK_USE_COUNT },
    });
    expect(recordContentAuditEvent).not.toHaveBeenCalled();
  });

  it('refuses an image that is gone', async () => {
    moveContentAssetToTrash.mockResolvedValueOnce(
      errorResult({ reason: MEDIA_TRASH_REFUSAL.NOT_FOUND }),
    );

    await expect(moveToTrash()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MEDIA_TRASH_REFUSAL.NOT_FOUND,
    });
  });

  it('refuses on an archived site without touching the image', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockContentEditorContext(MEMBERSHIP_ROLE.EDITOR, {
        deprovisionedAt: MOCK_ARCHIVED_AT,
      }),
    );

    await expect(moveToTrash()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MEDIA_TRASH_REFUSAL.ARCHIVED,
    });
    expect(moveContentAssetToTrash).not.toHaveBeenCalled();
  });

  it('refuses a malformed site id before the gate', async () => {
    await expect(
      moveAssetToTrashAction('', MOCK_CONTENT_ASSET_ID),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MEDIA_TRASH_REFUSAL.NOT_FOUND,
    });
    expect(requireContentEditor).not.toHaveBeenCalled();
  });

  it('logs and reports a failed move', async () => {
    const error = new Error();
    moveContentAssetToTrash.mockRejectedValueOnce(error);

    await expect(moveToTrash()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(recordContentAuditEvent).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledWith(
      MEDIA_LOG.TRASH_FAILED,
      expect.objectContaining({
        tenantId: MOCK_TENANT_ID,
        assetId: MOCK_CONTENT_ASSET_ID,
      }),
    );
  });
});
