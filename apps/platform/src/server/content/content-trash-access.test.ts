import {
  CONTENT_TRASH_LOG,
  CONTENT_TRASH_REFUSAL,
} from '@platform/constants/content-trash';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import {
  MOCK_TRASH_SERVER_ERROR,
  MOCK_TRASH_SUCCESS,
  mockTrashRefusal,
} from '@platform/testing/content-editor/trash-fixtures';
import {
  mockContentEditorContext,
  mockEditorMembershipContext,
  mockMembershipContext,
  mockOperatorMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
  mockReadyTenant,
} from '@platform/testing/tenants/fixtures';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { NEXT_NAVIGATION_ERROR } from '@shinefold/config';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';

import {
  admitContentTrashAction,
  runContentTrashWrite,
} from './content-trash-access';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/logger/logger');

const MOCK_TENANT = mockReadyTenant({ id: MOCK_TENANT_ID });
const MOCK_OWNER_CONTEXT = mockMembershipContext(MOCK_TENANT);
const MOCK_MANAGER_ONLY = { isManagerOnly: true };

describe(admitContentTrashAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(MOCK_OWNER_CONTEXT);
  });

  it('refuses a malformed site id without asking the gate', async () => {
    const access = await admitContentTrashAction('', MOCK_MANAGER_ONLY);

    expect(access).toEqual({
      isAdmitted: false,
      refusal: mockTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_FOUND),
    });
    expect(requireContentEditor).not.toHaveBeenCalled();
  });

  it('404s whoever the content gate turns away', async () => {
    vi.mocked(requireContentEditor).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND),
    );

    await expect(
      admitContentTrashAction(MOCK_TENANT_ID, MOCK_MANAGER_ONLY),
    ).rejects.toThrow(NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND);
  });

  it('refuses every action on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockContentEditorContext(MEMBERSHIP_ROLE.EDITOR, {
        deprovisionedAt: MOCK_ARCHIVED_AT,
      }),
    );

    const access = await admitContentTrashAction(MOCK_TENANT_ID, {
      isManagerOnly: false,
    });

    expect(access).toEqual({
      isAdmitted: false,
      refusal: mockTrashRefusal(CONTENT_TRASH_REFUSAL.ARCHIVED),
    });
  });

  it('refuses an editor what only the owner may do', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockEditorMembershipContext(MOCK_TENANT),
    );

    const access = await admitContentTrashAction(
      MOCK_TENANT_ID,
      MOCK_MANAGER_ONLY,
    );

    expect(access).toEqual({
      isAdmitted: false,
      refusal: mockTrashRefusal(CONTENT_TRASH_REFUSAL.NOT_ALLOWED),
    });
  });

  it('admits an editor to what every editor may do', async () => {
    const context = mockEditorMembershipContext(MOCK_TENANT);
    vi.mocked(requireContentEditor).mockResolvedValueOnce(context);

    const access = await admitContentTrashAction(MOCK_TENANT_ID, {
      isManagerOnly: false,
    });

    expect(access).toEqual({ isAdmitted: true, context });
  });

  it('admits the owner to what only the owner may do', async () => {
    const access = await admitContentTrashAction(
      MOCK_TENANT_ID,
      MOCK_MANAGER_ONLY,
    );

    expect(access).toEqual({ isAdmitted: true, context: MOCK_OWNER_CONTEXT });
  });

  it('admits an operator to what only the owner may do', async () => {
    const context = mockOperatorMembershipContext(MOCK_TENANT);
    vi.mocked(requireContentEditor).mockResolvedValueOnce(context);

    const access = await admitContentTrashAction(
      MOCK_TENANT_ID,
      MOCK_MANAGER_ONLY,
    );

    expect(access).toEqual({ isAdmitted: true, context });
  });
});

describe(runContentTrashWrite, () => {
  const failureEvent = CONTENT_TRASH_LOG.EMPTY_FAILED;
  const logContext = { tenantId: MOCK_TENANT_ID };

  it('returns what the write returns', async () => {
    const result = await runContentTrashWrite({
      failureEvent,
      logContext,
      write: async () => MOCK_TRASH_SUCCESS,
    });

    expect(result).toEqual(MOCK_TRASH_SUCCESS);
  });

  it('logs a write that throws and reports a server error', async () => {
    const error = new Error();

    const result = await runContentTrashWrite({
      failureEvent,
      logContext,
      write: () => Promise.reject(error),
    });

    expect(result).toEqual(MOCK_TRASH_SERVER_ERROR);
    expect(logger.error).toHaveBeenCalledExactlyOnceWith(failureEvent, {
      ...logContext,
      ...toLoggableError(error),
    });
  });
});
