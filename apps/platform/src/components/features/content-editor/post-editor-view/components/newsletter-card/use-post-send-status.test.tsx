import { mockReadPostSendStatus } from '@platform/testing/content-editor/post-newsletter-fixtures';
import {
  ACTION_OUTCOME,
  CLAIM_CHECKS_AFTER_PUBLISH,
  NEWSLETTER_SEND_STATUS,
  SEND_STATUS_REFRESH_MS,
} from '@shinefold/config';
import {
  MOCK_RECIPIENTS,
  MOCK_SEND_DATE,
  mockNewsletterPostSendStatus,
} from '@shinefold/config/testing/newsletter-post-send-status';
import { act, renderHook, waitFor } from '@testing-library/react';

import { usePostSendStatus } from './use-post-send-status';

const MOCK_SENDING = mockNewsletterPostSendStatus({
  status: NEWSLETTER_SEND_STATUS.SENDING,
});
const MOCK_SENT = mockNewsletterPostSendStatus({
  status: NEWSLETTER_SEND_STATUS.SENT,
  recipients: MOCK_RECIPIENTS,
  settledAt: MOCK_SEND_DATE,
});
const MOCK_NO_CLAIM = mockNewsletterPostSendStatus();
const MOCK_SERVER_ERROR = { outcome: ACTION_OUTCOME.SERVER_ERROR } as const;

const advanceOneRefresh = async () => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(SEND_STATUS_REFRESH_MS);
  });
};

const renderStatus = (readStatus: ReturnType<typeof mockReadPostSendStatus>) =>
  renderHook(
    ({ publishCount }) => usePostSendStatus(readStatus, publishCount),
    { initialProps: { publishCount: 0 } },
  );

const settle = async (hook: ReturnType<typeof renderStatus>) => {
  await waitFor(() => {
    expect(hook.result.current.isLoading).toBe(false);
  });
};

afterEach(() => {
  vi.useRealTimers();
});

describe(usePostSendStatus, () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  describe('while the post is sending', () => {
    let readStatus: ReturnType<typeof mockReadPostSendStatus>;
    let hook: ReturnType<typeof renderStatus>;

    beforeEach(async () => {
      readStatus = mockReadPostSendStatus(MOCK_SENDING);
      hook = renderStatus(readStatus);
      await settle(hook);
    });

    it('re-reads its status every ten seconds', async () => {
      const readsBefore = readStatus.mock.calls.length;

      await advanceOneRefresh();

      expect(readStatus).toHaveBeenCalledTimes(readsBefore + 1);
    });

    it('stops re-reading once the status settles', async () => {
      readStatus.mockResolvedValue(MOCK_SENT);
      await advanceOneRefresh();
      const readsAfterSettling = readStatus.mock.calls.length;

      await advanceOneRefresh();

      expect(hook.result.current.status).toEqual(MOCK_SENT);
      expect(readStatus).toHaveBeenCalledTimes(readsAfterSettling);
    });

    it('keeps the last status after a failed read', async () => {
      readStatus.mockResolvedValueOnce(MOCK_SERVER_ERROR);

      await advanceOneRefresh();

      expect(hook.result.current.status).toEqual(MOCK_SENDING);
      expect(hook.result.current.hasReadFailed).toBe(false);
    });
  });

  describe('with a post that has no claim', () => {
    let hook: ReturnType<typeof renderStatus>;

    beforeEach(async () => {
      hook = renderStatus(mockReadPostSendStatus(MOCK_NO_CLAIM));
      await settle(hook);
    });

    it('does not wait for a claim before a publish', () => {
      expect(hook.result.current.isAwaitingClaim).toBe(false);
    });

    it('waits for the claim for a bounded time after a publish', async () => {
      hook.rerender({ publishCount: 1 });
      await waitFor(() => {
        expect(hook.result.current.isAwaitingClaim).toBe(true);
      });

      for (let check = 0; check < CLAIM_CHECKS_AFTER_PUBLISH; check += 1) {
        await advanceOneRefresh();
      }

      expect(hook.result.current.isAwaitingClaim).toBe(false);
    });
  });

  it('says the status could not be read when no read has succeeded', async () => {
    const hook = renderStatus(
      mockReadPostSendStatus().mockResolvedValue(MOCK_SERVER_ERROR),
    );

    await settle(hook);

    expect(hook.result.current.hasReadFailed).toBe(true);
  });
});
