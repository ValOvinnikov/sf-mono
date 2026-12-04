import {
  MEDIA_ALT_TEXT_MAX_LENGTH,
  MEDIA_ASSET_REFUSAL,
  MEDIA_LOG,
} from '@platform/constants/media';
import { findContentEditor } from '@platform/server/auth/require-content-editor';
import { mockMediaImageDetails } from '@platform/testing/media/fixtures';
import { mockMembershipContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME, LOCALE_ISO_CODES } from '@shinefold/config';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TPartialByLocale } from '@shinefold/config/types';
import { queries } from '@shinefold/db';

import { revalidateAssetUsers } from './revalidate-asset-users';
import { updateAssetAltTextAction } from './update-asset-alt-text-action';

vi.mock('@platform/server/auth/require-content-editor', () => ({
  findContentEditor: vi.fn(),
}));

vi.mock('@shinefold/db', () => ({
  queries: { contentAssets: { updateContentAssetAltText: vi.fn() } },
}));

vi.mock('./revalidate-asset-users', () => ({
  revalidateAssetUsers: vi.fn(),
}));

const { EN, NL, FR } = LOCALE_ISO_CODES;
const MOCK_CONTEXT = mockMembershipContext(
  mockReadyTenant({ id: MOCK_TENANT_ID }),
);
const { id: MOCK_ASSET_ID } = mockMediaImageDetails();
const MOCK_ALT_TEXT = createMockFaker(8452).lorem.sentence();

const { updateContentAssetAltText } = vi.mocked(queries.contentAssets);

const update = (altText: TPartialByLocale<string> = { [EN]: MOCK_ALT_TEXT }) =>
  updateAssetAltTextAction(MOCK_TENANT_ID, MOCK_ASSET_ID, altText);

describe(updateAssetAltTextAction, () => {
  beforeEach(() => {
    vi.mocked(findContentEditor).mockResolvedValue(MOCK_CONTEXT);
    updateContentAssetAltText.mockResolvedValue(true);
  });

  it('saves the text, trimmed, and drops the languages left empty', async () => {
    await expect(
      update({ [EN]: ` ${MOCK_ALT_TEXT} `, [NL]: '  ', [FR]: '' }),
    ).resolves.toEqual({ outcome: ACTION_OUTCOME.SUCCESS });
    expect(updateContentAssetAltText).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_ASSET_ID,
      { [EN]: MOCK_ALT_TEXT },
    );
  });

  it('leaves the site as it is', async () => {
    await update();

    expect(revalidateAssetUsers).not.toHaveBeenCalled();
  });

  it.each([
    {
      scenario: 'someone not allowed to edit',
      context: undefined,
      reason: MEDIA_ASSET_REFUSAL.NOT_ALLOWED,
    },
    {
      scenario: 'an archived site',
      context: mockMembershipContext(
        mockReadyTenant({
          id: MOCK_TENANT_ID,
          deprovisionedAt: MOCK_ARCHIVED_AT,
        }),
      ),
      reason: MEDIA_ASSET_REFUSAL.ARCHIVED,
    },
  ])('refuses, and logs, a save by $scenario', async ({ context, reason }) => {
    vi.mocked(findContentEditor).mockResolvedValueOnce(context);

    const result = await update();

    expect(result).toEqual({ outcome: ACTION_OUTCOME.REFUSED, reason });
    expect(logger.warn).toHaveBeenCalledWith(
      MEDIA_LOG.ALT_TEXT_REFUSED,
      expect.objectContaining({ reason }),
    );
    expect(updateContentAssetAltText).not.toHaveBeenCalled();
  });

  it('refuses text over the length limit', async () => {
    await expect(
      update({ [EN]: 'a'.repeat(MEDIA_ALT_TEXT_MAX_LENGTH + 1) }),
    ).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MEDIA_ASSET_REFUSAL.NOT_FOUND,
    });
    expect(updateContentAssetAltText).not.toHaveBeenCalled();
  });

  it('refuses an image that is gone', async () => {
    updateContentAssetAltText.mockResolvedValueOnce(false);

    await expect(update()).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: MEDIA_ASSET_REFUSAL.NOT_FOUND,
    });
  });

  it('logs a failed write and answers with a server error', async () => {
    updateContentAssetAltText.mockRejectedValueOnce(new Error());

    await expect(update()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      MEDIA_LOG.ALT_TEXT_FAILED,
      expect.objectContaining({ assetId: MOCK_ASSET_ID }),
    );
  });
});
