import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { readNewsletterPostSendStatus } from '@platform/server/newsletter-post-send/read-newsletter-post-send-status';
import { readPostSendRequest } from '@platform/server/newsletter-post-send/read-post-send-request';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { mockPostSendRequest } from '@platform/testing/content-editor/post-newsletter-fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_MALFORMED_TENANT_ID,
  MOCK_TENANT_ID,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import {
  ACTION_OUTCOME,
  NEWSLETTER_SEND_STATUS_REFUSAL,
} from '@shinefold/config';
import { mockNewsletterPostSendStatus } from '@shinefold/config/testing/newsletter-post-send-status';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';

import { readPostSendStatusAction } from './read-post-send-status-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/env/env');
vi.mock('@shinefold/db');
vi.mock('@platform/utils/logger/logger');
vi.mock(
  '@platform/server/newsletter-post-send/read-newsletter-post-send-status',
);
vi.mock('@platform/server/newsletter-post-send/read-post-send-request');

const MOCK_STATUS = mockNewsletterPostSendStatus();
const MOCK_REQUEST = mockPostSendRequest();
const MOCK_READ_ERROR = new Error('read failed');

const readStatus = (tenantId = MOCK_TENANT_ID) =>
  readPostSendStatusAction(tenantId, MOCK_CONTENT_DOCUMENT_ID);

describe(readPostSendStatusAction, () => {
  beforeEach(() => {
    vi.mocked(readPostSendRequest).mockResolvedValue(MOCK_REQUEST);
    vi.mocked(readNewsletterPostSendStatus).mockResolvedValue(MOCK_STATUS);
  });

  it('answers the send status of the post as it is published', async () => {
    await expect(readStatus()).resolves.toEqual(MOCK_STATUS);
    expect(readPostSendRequest).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
    );
    expect(readNewsletterPostSendStatus).toHaveBeenCalledWith(
      expect.objectContaining({ id: MOCK_TENANT_ID }),
      MOCK_REQUEST,
    );
  });

  it('still answers the status on an archived site', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockContentEditorContext(MEMBERSHIP_ROLE.EDITOR, {
        deprovisionedAt: MOCK_ARCHIVED_AT,
      }),
    );

    await expect(readStatus()).resolves.toEqual(MOCK_STATUS);
  });

  it('refuses a malformed site id without reading anything', async () => {
    await expect(readStatus(MOCK_MALFORMED_TENANT_ID)).resolves.toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: NEWSLETTER_SEND_STATUS_REFUSAL.FORBIDDEN,
    });
    expect(readNewsletterPostSendStatus).not.toHaveBeenCalled();
  });

  it('logs a failed read and answers a server error', async () => {
    vi.mocked(readNewsletterPostSendStatus).mockRejectedValueOnce(
      MOCK_READ_ERROR,
    );

    await expect(readStatus()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SERVER_ERROR,
    });
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.POST_SEND_STATUS_FAILED,
      expect.objectContaining({
        tenantId: MOCK_TENANT_ID,
        postId: MOCK_CONTENT_DOCUMENT_ID,
      }),
    );
  });
});
