import { faker } from '@faker-js/faker';
import { ACTION_OUTCOME, CAPABILITY, ERROR_CODE } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { errorResult, okResult } from '@shinefold/utils';
import { BOOKMARK_LOG } from '@web/constants/bookmark';
import { isReaderAccountFeatureEnabledForTenant } from '@web/server/settings-features/is-reader-account-enabled/is-reader-account-enabled';
import { getRequestTenantId } from '@web/server/tenant/request-tenant/request-tenant';
import { resolveWritableTenant } from '@web/server/tenant/write-gate/write-gate';
import {
  MOCK_INACTIVE_WRITE_REFUSAL,
  MOCK_UNRESOLVED_WRITE_REFUSAL,
} from '@web/testing/server/tenant/fixtures';
import { MOCK_ERROR } from '@web/testing/shared/error/fixtures';
import { arrangeNoSessionOnce } from '@web/testing/shared/session/arrange-no-session-once';
import { MOCK_USER_ID } from '@web/testing/shared/session/fixtures';
import { MOCK_TENANT_ID } from '@web/testing/shared/tenant/fixtures';
import { logger } from '@web/utils/logger/logger';

import { getBookmarkStatus, setBookmarkStatus } from './bookmark-actions';

vi.mock('@web/server/auth/auth');

vi.mock('@web/server/tenant/request-tenant/request-tenant');

vi.mock('@web/server/tenant/write-gate/write-gate');

vi.mock(
  '@web/server/settings-features/is-reader-account-enabled/is-reader-account-enabled',
);

vi.mock('@shinefold/db', () => ({
  queries: {
    bookmarks: {
      isBookmarked: vi.fn(),
      addBookmark: vi.fn(),
      removeBookmark: vi.fn(),
    },
  },
}));

faker.seed(6010);

const MOCK_POST_ID = faker.string.uuid();
const MOCK_BOOKMARK = {
  createdAt: faker.date.past(),
  tenantId: MOCK_TENANT_ID,
  userId: MOCK_USER_ID,
  postId: MOCK_POST_ID,
};
const NO_SESSION = 'there is no session';
const NO_TENANT = 'no tenant resolves';

describe(getBookmarkStatus, () => {
  it.each([
    [NO_SESSION, arrangeNoSessionOnce],
    [
      NO_TENANT,
      () => vi.mocked(getRequestTenantId).mockResolvedValueOnce(undefined),
    ],
  ])('answers false without querying the db when %s', async (_, arrange) => {
    arrange();

    const isBookmarked = await getBookmarkStatus(MOCK_POST_ID);

    expect(isBookmarked).toBe(false);
    expect(queries.bookmarks.isBookmarked).not.toHaveBeenCalled();
  });

  it('answers the stored status for a signed-in user', async () => {
    vi.mocked(queries.bookmarks.isBookmarked).mockResolvedValueOnce(true);

    const isBookmarked = await getBookmarkStatus(MOCK_POST_ID);

    expect(isBookmarked).toBe(true);
    expect(queries.bookmarks.isBookmarked).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_USER_ID,
      MOCK_POST_ID,
    );
  });
});

describe(setBookmarkStatus, () => {
  it.each([
    [ACTION_OUTCOME.SERVER_ERROR, NO_SESSION, arrangeNoSessionOnce],
    [
      ACTION_OUTCOME.SERVER_ERROR,
      NO_TENANT,
      () =>
        vi
          .mocked(resolveWritableTenant)
          .mockResolvedValueOnce(MOCK_UNRESOLVED_WRITE_REFUSAL),
    ],
    [
      ACTION_OUTCOME.UNAVAILABLE,
      'the tenant is not active',
      () =>
        vi
          .mocked(resolveWritableTenant)
          .mockResolvedValueOnce(MOCK_INACTIVE_WRITE_REFUSAL),
    ],
    [
      ACTION_OUTCOME.UNAVAILABLE,
      'bookmarks are switched off',
      () =>
        vi
          .mocked(isReaderAccountFeatureEnabledForTenant)
          .mockResolvedValueOnce(false),
    ],
  ])('answers %s without writing when %s', async (outcome, _, arrange) => {
    arrange();

    const saveResult = await setBookmarkStatus(MOCK_POST_ID, true);
    arrange();
    const removeResult = await setBookmarkStatus(MOCK_POST_ID, false);

    expect(saveResult).toEqual({ outcome });
    expect(removeResult).toEqual({ outcome });
    expect(queries.bookmarks.addBookmark).not.toHaveBeenCalled();
    expect(queries.bookmarks.removeBookmark).not.toHaveBeenCalled();
  });

  it('warns naming the tenant when it is not active', async () => {
    vi.mocked(resolveWritableTenant).mockResolvedValueOnce(
      MOCK_INACTIVE_WRITE_REFUSAL,
    );

    await setBookmarkStatus(MOCK_POST_ID, true);

    expect(logger.warn).toHaveBeenCalledWith(BOOKMARK_LOG.TENANT_NOT_ACTIVE, {
      postId: MOCK_POST_ID,
      tenantId: MOCK_TENANT_ID,
    });
  });

  it('checks bookmarks as a reader-account feature of the tenant it writes to', async () => {
    await setBookmarkStatus(MOCK_POST_ID, true);

    expect(isReaderAccountFeatureEnabledForTenant).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      CAPABILITY.BOOKMARKS,
    );
  });

  it('adds a bookmark for the signed-in user when bookmarking', async () => {
    vi.mocked(queries.bookmarks.addBookmark).mockResolvedValueOnce(
      okResult(MOCK_BOOKMARK),
    );

    const result = await setBookmarkStatus(MOCK_POST_ID, true);

    expect(result).toEqual({ outcome: ACTION_OUTCOME.SUCCESS });
    expect(queries.bookmarks.addBookmark).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_USER_ID,
      MOCK_POST_ID,
    );
    expect(queries.bookmarks.removeBookmark).not.toHaveBeenCalled();
  });

  it('removes the bookmark for the signed-in user when unbookmarking', async () => {
    const result = await setBookmarkStatus(MOCK_POST_ID, false);

    expect(result).toEqual({ outcome: ACTION_OUTCOME.SUCCESS });
    expect(queries.bookmarks.removeBookmark).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_USER_ID,
      MOCK_POST_ID,
    );
    expect(queries.bookmarks.addBookmark).not.toHaveBeenCalled();
  });

  it.each([
    [
      'resolves a typed failure',
      () =>
        vi
          .mocked(queries.bookmarks.addBookmark)
          .mockResolvedValueOnce(errorResult(ERROR_CODE.DB_NOT_FOUND)),
    ],
    [
      'throws an error',
      () =>
        vi
          .mocked(queries.bookmarks.addBookmark)
          .mockRejectedValueOnce(MOCK_ERROR),
    ],
  ])(
    'answers server-error and logs the tenant when the write %s',
    async (_, arrange) => {
      arrange();

      const result = await setBookmarkStatus(MOCK_POST_ID, true);

      expect(result).toEqual({ outcome: ACTION_OUTCOME.SERVER_ERROR });
      expect(logger.error).toHaveBeenCalledWith(
        BOOKMARK_LOG.UPDATE_FAILED,
        expect.objectContaining({
          postId: MOCK_POST_ID,
          tenantId: MOCK_TENANT_ID,
        }),
      );
    },
  );
});
