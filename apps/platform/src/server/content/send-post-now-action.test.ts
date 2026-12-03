import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { readPostSendRequest } from '@platform/server/newsletter-post-send/read-post-send-request';
import { startNewsletterPostSendNow } from '@platform/server/newsletter-post-send/start-newsletter-post-send-now';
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
  NEWSLETTER_SEND_NOW_REFUSAL,
  type TNewsletterSendNowRefusal,
} from '@shinefold/config';
import { MEMBERSHIP_ROLE } from '@shinefold/db/constants';

import { sendPostNowAction } from './send-post-now-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/env/env');
vi.mock('@shinefold/db');
vi.mock('@platform/utils/logger/logger');
vi.mock('@platform/server/newsletter-post-send/read-post-send-request');
vi.mock('@platform/server/newsletter-post-send/start-newsletter-post-send-now');

const MOCK_REQUEST = mockPostSendRequest();
const MOCK_SEND_ERROR = new Error('send failed');

const refused = (reason: TNewsletterSendNowRefusal) => ({
  outcome: ACTION_OUTCOME.REFUSED,
  reason,
});

const sendNow = (tenantId = MOCK_TENANT_ID) =>
  sendPostNowAction(tenantId, MOCK_CONTENT_DOCUMENT_ID);

describe(sendPostNowAction, () => {
  beforeEach(() => {
    vi.mocked(readPostSendRequest).mockResolvedValue(MOCK_REQUEST);
    vi.mocked(startNewsletterPostSendNow).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
  });

  it('starts one send of the post as it is published', async () => {
    await expect(sendNow()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
    });
    expect(startNewsletterPostSendNow).toHaveBeenCalledWith(
      expect.objectContaining({ id: MOCK_TENANT_ID }),
      MOCK_REQUEST,
    );
  });

  it('answers the refusal the send gives', async () => {
    vi.mocked(startNewsletterPostSendNow).mockResolvedValueOnce(
      refused(NEWSLETTER_SEND_NOW_REFUSAL.ALREADY_SENT),
    );

    await expect(sendNow()).resolves.toEqual(
      refused(NEWSLETTER_SEND_NOW_REFUSAL.ALREADY_SENT),
    );
  });

  it('refuses on an archived site without sending', async () => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(
      mockContentEditorContext(MEMBERSHIP_ROLE.EDITOR, {
        deprovisionedAt: MOCK_ARCHIVED_AT,
      }),
    );

    await expect(sendNow()).resolves.toEqual(
      refused(NEWSLETTER_SEND_NOW_REFUSAL.FORBIDDEN),
    );
    expect(startNewsletterPostSendNow).not.toHaveBeenCalled();
  });

  it('refuses a malformed site id without sending', async () => {
    await expect(sendNow(MOCK_MALFORMED_TENANT_ID)).resolves.toEqual(
      refused(NEWSLETTER_SEND_NOW_REFUSAL.FORBIDDEN),
    );
    expect(startNewsletterPostSendNow).not.toHaveBeenCalled();
  });

  it('logs a send that throws and answers that it failed', async () => {
    vi.mocked(startNewsletterPostSendNow).mockRejectedValueOnce(
      MOCK_SEND_ERROR,
    );

    await expect(sendNow()).resolves.toEqual(
      refused(NEWSLETTER_SEND_NOW_REFUSAL.SEND_FAILED),
    );
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.POST_SEND_NOW_FAILED,
      expect.objectContaining({
        tenantId: MOCK_TENANT_ID,
        postId: MOCK_CONTENT_DOCUMENT_ID,
      }),
    );
  });
});
