import type { TPostNewsletterActions } from '@platform/components/features/content-editor/post-editor-view/components/newsletter-card/newsletter-card';
import messages from '@platform/i18n/messages/en.json' with { type: 'json' };
import type { TReadPostSendStatus } from '@platform/server/content/read-post-send-status-action';
import type { TSendPostNow } from '@platform/server/content/send-post-now-action';
import {
  ACTION_OUTCOME,
  LOCALE_ISO_CODES,
  type TNewsletterPostSendStatus,
} from '@shinefold/config';
import { mockNewsletterPostSendStatus } from '@shinefold/config/testing/newsletter-post-send-status';
import { createTranslator } from 'next-intl';

const tNewsletter = createTranslator({
  locale: LOCALE_ISO_CODES.EN,
  messages,
  namespace: 'postNewsletter',
});

export const newsletterLine = (
  key: Parameters<typeof tNewsletter.markup>[0],
  values: Record<string, string | number> = {},
) => tNewsletter.markup(key, { ...values, strong: (chunks: string) => chunks });

export const mockReadPostSendStatus = (
  status: TNewsletterPostSendStatus = mockNewsletterPostSendStatus(),
) => vi.fn<TReadPostSendStatus>().mockResolvedValue(status);

export const mockSendPostNow = () =>
  vi.fn<TSendPostNow>().mockResolvedValue({ outcome: ACTION_OUTCOME.SUCCESS });

export const mockUnsettledPostNewsletterActions =
  (): TPostNewsletterActions => ({
    readStatus: vi.fn<TReadPostSendStatus>(() => new Promise(() => {})),
    sendNow: mockSendPostNow(),
  });

export const mockPostNewsletterActions = (
  status?: TNewsletterPostSendStatus,
): TPostNewsletterActions => ({
  readStatus: mockReadPostSendStatus(status),
  sendNow: mockSendPostNow(),
});
