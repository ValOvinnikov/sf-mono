import { MEDIA_ASSET_REFUSAL, MEDIA_LOG } from '@platform/constants/media';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { mockMediaImageDetails } from '@platform/testing/media/fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';

import { revalidateAssetUsers } from './revalidate-asset-users';
import { updateAssetFocalPointAction } from './update-asset-focal-point-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  findContentEditor: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: { contentAssets: { updateContentAssetFocalPoint: vi.fn() } },
}));

vi.mock('next/server');

vi.mock('./revalidate-asset-users', () => ({
  revalidateAssetUsers: vi.fn(),
}));

const MOCK_CONTEXT = mockMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const { id: MOCK_ASSET_ID } = mockMediaImageDetails();
const MOCK_FOCAL_POINT = { x: 0.25, y: 0.75 };

const { updateContentAssetFocalPoint } = vi.mocked(queries.contentAssets);

const update = (focalPoint = MOCK_FOCAL_POINT) =>
  updateAssetFocalPointAction(MOCK_TENANT_ID, MOCK_ASSET_ID, focalPoint);

describe(updateAssetFocalPointAction, () => {
  beforeEach(() => {
    vi.mocked(findContentEditor).mockResolvedValue(MOCK_CONTEXT);
    updateContentAssetFocalPoint.mockResolvedValue(true);
  });

  it('saves the point, then tells the site about the image’s users', async () => {
    await expect(update()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    expect(updateContentAssetFocalPoint).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_ASSET_ID,
      MOCK_FOCAL_POINT,
    );
    expect(revalidateAssetUsers).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_ASSET_ID,
    );
  });

  it('refuses, and logs, a save by someone not allowed to edit', async () => {
    vi.mocked(findContentEditor).mockResolvedValueOnce(undefined);

    await expect(update()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MEDIA_ASSET_REFUSAL.NOT_ALLOWED,
    });
    expect(logger.warn).toHaveBeenCalledWith(
      MEDIA_LOG.FOCAL_POINT_REFUSED,
      expect.objectContaining({ reason: MEDIA_ASSET_REFUSAL.NOT_ALLOWED }),
    );
    expect(updateContentAssetFocalPoint).not.toHaveBeenCalled();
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

    await expect(update()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MEDIA_ASSET_REFUSAL.ARCHIVED,
    });
    expect(updateContentAssetFocalPoint).not.toHaveBeenCalled();
  });

  it('refuses a point outside the image', async () => {
    await expect(update({ x: 1.5, y: -0.5 })).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MEDIA_ASSET_REFUSAL.NOT_FOUND,
    });
    expect(updateContentAssetFocalPoint).not.toHaveBeenCalled();
  });

  it('refuses an image that is gone, and tells the site nothing', async () => {
    updateContentAssetFocalPoint.mockResolvedValueOnce(false);

    await expect(update()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MEDIA_ASSET_REFUSAL.NOT_FOUND,
    });
    expect(revalidateAssetUsers).not.toHaveBeenCalled();
  });

  it('logs a failed write and answers with a server error', async () => {
    updateContentAssetFocalPoint.mockRejectedValueOnce(new Error());

    await expect(update()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      MEDIA_LOG.FOCAL_POINT_FAILED,
      expect.objectContaining({ assetId: MOCK_ASSET_ID }),
    );
    expect(revalidateAssetUsers).not.toHaveBeenCalled();
  });
});
