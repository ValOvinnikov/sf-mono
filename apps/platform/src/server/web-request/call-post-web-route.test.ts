import {
  AI_SUGGEST_PATH,
  AI_SUGGEST_REFUSAL,
  type TAiSuggestRefusal,
} from '@platform/constants/ai-assistance';
import { postToWebApp } from '@platform/server/web-request/post-to-web-app';
import { MOCK_CONTENT_DOCUMENT_ID } from '@platform/testing/content-editor/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import {
  ACTION_OUTCOME,
  HTTP_STATUS,
  isOutcomeRefused,
  isOutcomeServerError,
} from '@shinefold/config';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';

import { callPostWebRoute } from './call-post-web-route';

vi.mock('@platform/server/web-request/post-to-web-app');
vi.mock('@platform/utils/logger/logger');
vi.mock('@platform/utils/env/env');

const MOCK_CONTEXT = {
  tenantId: MOCK_TENANT_ID,
  postId: MOCK_CONTENT_DOCUMENT_ID,
};
const MOCK_BODY = { fields: [AI_ASSIST_FIELD.META_DESCRIPTION] };
const MOCK_LOG = { skipped: 'test.skipped', failed: 'test.failed' };
const MOCK_SUCCESS = { outcome: ACTION_OUTCOME.SUCCESS, suggestions: {} };

type TCallOverrides = {
  readSuccess?: () => Promise<TMaybeUndefined<typeof MOCK_SUCCESS>>;
  recheckRefusal?: () => Promise<TMaybeUndefined<TAiSuggestRefusal>>;
};

const call = ({
  readSuccess = async () => MOCK_SUCCESS,
  recheckRefusal = async () => AI_SUGGEST_REFUSAL.ALLOWANCE_USED,
}: TCallOverrides = {}) =>
  callPostWebRoute({
    path: AI_SUGGEST_PATH,
    context: MOCK_CONTEXT,
    body: MOCK_BODY,
    log: MOCK_LOG,
    readSuccess,
    recheckRefusal,
  });

const answerWith = (status: number) =>
  vi.mocked(postToWebApp).mockResolvedValue(new Response(null, { status }));

describe(callPostWebRoute, () => {
  it('logs the skip and fails when the web app cannot be reached', async () => {
    vi.mocked(postToWebApp).mockResolvedValue(undefined);

    const result = await call();

    expect(isOutcomeServerError(result)).toBe(true);
    expect(logger.error).toHaveBeenCalledWith(MOCK_LOG.skipped, MOCK_CONTEXT);
  });

  describe('when the route answers OK', () => {
    beforeEach(() => {
      answerWith(HTTP_STATUS.OK);
    });

    it('posts the post context together with the body to the route', async () => {
      await call();

      expect(postToWebApp).toHaveBeenCalledWith(
        expect.objectContaining({
          path: AI_SUGGEST_PATH,
          body: { ...MOCK_CONTEXT, ...MOCK_BODY },
        }),
      );
    });

    it('returns what the route answered', async () => {
      const result = await call();

      expect(result).toBe(MOCK_SUCCESS);
    });

    it('fails when the answer cannot be read', async () => {
      const result = await call({ readSuccess: async () => undefined });

      expect(isOutcomeServerError(result)).toBe(true);
    });
  });

  describe('when the route answers forbidden', () => {
    beforeEach(() => {
      answerWith(HTTP_STATUS.FORBIDDEN);
    });

    it('returns the refusal found on a second look', async () => {
      const result = await call();

      expect(isOutcomeRefused(result) && result.reason).toBe(
        AI_SUGGEST_REFUSAL.ALLOWANCE_USED,
      );
      expect(logger.error).not.toHaveBeenCalled();
    });

    it('logs the status and fails with no refusal behind it', async () => {
      const result = await call({
        recheckRefusal: async () => undefined,
      });

      expect(isOutcomeServerError(result)).toBe(true);
      expect(logger.error).toHaveBeenCalledWith(MOCK_LOG.failed, {
        ...MOCK_CONTEXT,
        responseStatus: HTTP_STATUS.FORBIDDEN,
      });
    });
  });
});
