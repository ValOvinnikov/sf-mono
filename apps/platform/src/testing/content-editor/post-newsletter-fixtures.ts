import type { TPostNewsletterSetup } from '@platform/components/features/content-editor/post-editor-view/components/newsletter-card/newsletter-card';
import type { TReadPostSendStatus } from '@platform/server/content/read-post-send-status-action';
import type { TSendPostNow } from '@platform/server/content/send-post-now-action';
import type { TSendPostTest } from '@platform/server/content/send-post-test-action';
import type { TNewsletterPostSendRequest } from '@platform/server/newsletter-post-send/read-newsletter-post-send';
import { MOCK_SIGN_IN_EMAIL } from '@platform/testing/auth/fixtures';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { makeEnMarkupLine } from '@platform/testing/en-translator';
import {
  ACTION_OUTCOME,
  type TNewsletterPostSendStatus,
} from '@shinefold/config';
import { mockNewsletterPostSendStatus } from '@shinefold/config/testing/newsletter-post-send-status';

export const newsletterLine = makeEnMarkupLine('postNewsletter');

export const MOCK_SEND_ERROR = new Error('send failed');

export const mockPostSendRequest = (
  overrides: Partial<TNewsletterPostSendRequest> = {},
): TNewsletterPostSendRequest => ({
  postId: MOCK_CONTENT_DOCUMENT_ID,
  isPublished: true,
  ...overrides,
});

export const mockReadPostSendStatus = (
  status: TNewsletterPostSendStatus = mockNewsletterPostSendStatus(),
) => vi.fn<TReadPostSendStatus>().mockResolvedValue(status);

const mockSendPostNow = () =>
  vi.fn<TSendPostNow>().mockResolvedValue({ outcome: ACTION_OUTCOME.SUCCESS });

const mockSendPostTest = () =>
  vi.fn<TSendPostTest>().mockResolvedValue({
    outcome: ACTION_OUTCOME.SUCCESS,
    recipient: MOCK_SIGN_IN_EMAIL,
  });

export const mockUnsettledPostNewsletterSetup = (): TPostNewsletterSetup => ({
  readStatus: vi.fn<TReadPostSendStatus>(() => new Promise(() => {})),
  sendNow: mockSendPostNow(),
  sendTest: mockSendPostTest(),
  isNewsletterInPlan: true,
});

export const mockPostNewsletterSetup = (
  status?: TNewsletterPostSendStatus,
  overrides: Partial<TPostNewsletterSetup> = {},
): TPostNewsletterSetup => ({
  readStatus: mockReadPostSendStatus(status),
  sendNow: mockSendPostNow(),
  sendTest: mockSendPostTest(),
  isNewsletterInPlan: true,
  ...overrides,
});
