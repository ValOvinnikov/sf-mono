import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { POST_FIELD } from '@platform/constants/post-editor';
import { getSessionEmail } from '@platform/server/auth/get-session-email';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { sendNewsletterPostTest } from '@platform/server/newsletter-post-send/send-newsletter-post-test';
import { MOCK_SIGN_IN_EMAIL } from '@platform/testing/auth/fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_POST_ADDRESS,
  MOCK_POST_SLUG,
  MOCK_POST_TITLE,
  mockPostDocument,
  mockStoredContentDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_SEND_ERROR } from '@platform/testing/content-editor/post-newsletter-fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_MALFORMED_TENANT_ID,
  MOCK_TENANT_ID,
} from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import {
  ACTION_OUTCOME,
  LOCALE_ISO_CODES,
  NEWSLETTER_TEST_SEND_REFUSAL,
  TENANT_PLAN,
} from '@shinefold/config';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY, MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import {
  MOCK_CONTENT_ASSET_ID,
  MOCK_STARTER_IMAGE_URL,
  mockContentAssetRow,
} from '@shinefold/db/testing/content-assets/fixtures';

import { sendPostTestAction } from './send-post-test-action';

vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/server/auth/get-session-email', () => ({
  getSessionEmail: vi.fn(),
}));
vi.mock('@platform/utils/env/env');
vi.mock('@platform/utils/logger/logger');
vi.mock(
  '@platform/server/newsletter-post-send/send-newsletter-post-test',
  () => ({
    sendNewsletterPostTest: vi.fn(),
  }),
);
vi.mock('@shinefold/db', () => ({
  queries: {
    contentDocuments: { getContentDocument: vi.fn() },
    contentAssets: { getContentAsset: vi.fn() },
  },
}));

const { getContentDocument } = vi.mocked(queries.contentDocuments);
const { getContentAsset } = vi.mocked(queries.contentAssets);

const savedPost = (overrides: Partial<TContentDocument> = {}) =>
  mockStoredContentDocument({
    document: mockPostDocument({
      [POST_FIELD.SLUG]: MOCK_POST_ADDRESS,
      [POST_FIELD.HERO_IMAGE]: { asset: { _ref: MOCK_CONTENT_ASSET_ID } },
      ...overrides,
    }),
  });

const editorOn = (tenant: Partial<TTenant> = {}) =>
  mockContentEditorContext(MEMBERSHIP_ROLE.EDITOR, {
    plan: TENANT_PLAN.GROWTH,
    ...tenant,
  });

const sendTest = (tenantId = MOCK_TENANT_ID) =>
  sendPostTestAction(tenantId, MOCK_CONTENT_DOCUMENT_ID);

describe(sendPostTestAction, () => {
  beforeEach(() => {
    vi.mocked(requireContentEditor).mockResolvedValue(editorOn());
    vi.mocked(getSessionEmail).mockResolvedValue(MOCK_SIGN_IN_EMAIL);
    getContentDocument.mockResolvedValue(savedPost());
    getContentAsset.mockResolvedValue(
      mockContentAssetRow(MOCK_TENANT_ID, { url: MOCK_STARTER_IMAGE_URL }),
    );
    vi.mocked(sendNewsletterPostTest).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
      recipient: MOCK_SIGN_IN_EMAIL,
    });
  });

  it('emails the post as last saved to the signed-in person', async () => {
    const context = editorOn();
    vi.mocked(requireContentEditor).mockResolvedValueOnce(context);

    await expect(sendTest()).resolves.toEqual({
      outcome: ACTION_OUTCOME.SUCCESS,
      recipient: MOCK_SIGN_IN_EMAIL,
    });
    expect(getContentDocument).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_CONTENT_DOCUMENT_ID,
      CONTENT_COPY.DRAFT,
    );
    expect(sendNewsletterPostTest).toHaveBeenCalledWith(
      {
        tenant: context.tenant,
        userId: context.membership.userId,
        email: MOCK_SIGN_IN_EMAIL,
      },
      {
        title: MOCK_POST_TITLE,
        excerpt: '',
        takeaways: [],
        coverImageUrl: new URL(MOCK_STARTER_IMAGE_URL, context.tenant.siteUrl)
          .href,
        slug: MOCK_POST_SLUG,
        locale: LOCALE_ISO_CODES.EN,
      },
    );
  });

  it('sends without a cover image when the post has none', async () => {
    getContentDocument.mockResolvedValueOnce(
      savedPost({ [POST_FIELD.HERO_IMAGE]: undefined }),
    );

    await sendTest();

    expect(sendNewsletterPostTest).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ coverImageUrl: undefined }),
    );
  });

  it.each([
    { post: 'no address', stored: savedPost({ [POST_FIELD.SLUG]: undefined }) },
    { post: 'no title', stored: savedPost({ [POST_FIELD.TITLE]: undefined }) },
    { post: 'no saved copy', stored: undefined },
  ])('refuses a post with $post as invalid', async ({ stored }) => {
    getContentDocument.mockResolvedValueOnce(stored);

    await expect(sendTest()).resolves.toEqual(
      refusedOutcome(NEWSLETTER_TEST_SEND_REFUSAL.INVALID_FIELDS),
    );
    expect(sendNewsletterPostTest).not.toHaveBeenCalled();
  });

  it.each([
    { site: 'an archived site', tenant: { deprovisionedAt: MOCK_ARCHIVED_AT } },
    {
      site: 'a plan without Newsletter',
      tenant: { plan: TENANT_PLAN.STARTER },
    },
  ])('refuses on $site without sending', async ({ tenant }) => {
    vi.mocked(requireContentEditor).mockResolvedValueOnce(editorOn(tenant));

    await expect(sendTest()).resolves.toEqual(
      refusedOutcome(NEWSLETTER_TEST_SEND_REFUSAL.FORBIDDEN),
    );
    expect(sendNewsletterPostTest).not.toHaveBeenCalled();
  });

  it('refuses a session without an email address', async () => {
    vi.mocked(getSessionEmail).mockResolvedValueOnce(undefined);

    await expect(sendTest()).resolves.toEqual(
      refusedOutcome(NEWSLETTER_TEST_SEND_REFUSAL.FORBIDDEN),
    );
  });

  it('refuses a malformed tenant id before any access check', async () => {
    await expect(sendTest(MOCK_MALFORMED_TENANT_ID)).resolves.toEqual(
      refusedOutcome(NEWSLETTER_TEST_SEND_REFUSAL.FORBIDDEN),
    );
    expect(requireContentEditor).not.toHaveBeenCalled();
  });

  it('logs a send that throws and answers send failed', async () => {
    vi.mocked(sendNewsletterPostTest).mockRejectedValueOnce(MOCK_SEND_ERROR);

    await expect(sendTest()).resolves.toEqual(
      refusedOutcome(NEWSLETTER_TEST_SEND_REFUSAL.SEND_FAILED),
    );
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.POST_TEST_SEND_FAILED,
      expect.objectContaining({
        tenantId: MOCK_TENANT_ID,
        postId: MOCK_CONTENT_DOCUMENT_ID,
      }),
    );
  });
});
