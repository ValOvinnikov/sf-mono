import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { MOCK_SIGN_IN_USER_ID } from '@platform/testing/auth/fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_CONTENT_REVISION,
  MOCK_NEXT_CONTENT_REVISION,
} from '@platform/testing/content-editor/fixtures';
import {
  MOCK_EXISTING_REDIRECT_ID,
  MOCK_REDIRECT_WRITES,
} from '@platform/testing/content-editor/landing-redirect-fixtures';
import { mockLandingPageDocument } from '@platform/testing/content-editor/page-editor-fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { queries } from '@shinefold/db';
import { CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import type {
  TRedirectWrites,
  TWrittenRedirect,
} from '@shinefold/db/queries/content-documents';
import { errorResult, okResult } from '@shinefold/utils';

import { publishWithRedirects } from './publish-with-redirects';

vi.mock('@platform/utils/env/env');
vi.mock('@platform/utils/logger/logger');
vi.mock('@shinefold/db');

const MOCK_LISTED = [
  { id: MOCK_CONTENT_DOCUMENT_ID, revision: MOCK_CONTENT_REVISION },
];
const MOCK_PUBLISHED = {
  id: MOCK_CONTENT_DOCUMENT_ID,
  revision: MOCK_NEXT_CONTENT_REVISION,
  before: undefined,
  after: mockLandingPageDocument(),
};

const { publishContentDocuments } = vi.mocked(queries.contentDocuments);

const publishedWith = (redirects: TWrittenRedirect[]) =>
  okResult({ documents: [MOCK_PUBLISHED], redirects });

const publish = (redirects?: TRedirectWrites) =>
  publishWithRedirects(
    MOCK_TENANT_ID,
    MOCK_SIGN_IN_USER_ID,
    MOCK_LISTED,
    redirects,
  );

describe(publishWithRedirects, () => {
  beforeEach(() => {
    publishContentDocuments.mockResolvedValue(publishedWith([]));
  });

  it('publishes the documents and the redirect writes in one statement', async () => {
    await expect(publish(MOCK_REDIRECT_WRITES)).resolves.toEqual(
      publishedWith([]),
    );
    expect(publishContentDocuments).toHaveBeenCalledExactlyOnceWith(
      MOCK_TENANT_ID,
      MOCK_LISTED,
      MOCK_SIGN_IN_USER_ID,
      MOCK_REDIRECT_WRITES,
    );
  });

  it('fails, and logs, when a redirect changed since it was planned', async () => {
    publishContentDocuments.mockResolvedValueOnce(
      errorResult([
        {
          id: MOCK_EXISTING_REDIRECT_ID,
          reason: CONTENT_WRITE_REFUSAL.NOT_FOUND,
        },
      ]),
    );

    await expect(publish(MOCK_REDIRECT_WRITES)).resolves.toEqual(
      errorResult({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
        hasRedirectFailed: true,
      }),
    );
    expect(logger.warn).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PUBLISH_REDIRECT_FAILED,
      expect.objectContaining({ redirectId: MOCK_EXISTING_REDIRECT_ID }),
    );
  });

  it('fails, and logs, when the write with redirects throws', async () => {
    publishContentDocuments.mockRejectedValueOnce(new Error());

    await expect(publish(MOCK_REDIRECT_WRITES)).resolves.toEqual(
      errorResult({
        outcome: ACTION_OUTCOME.SERVER_ERROR,
        hasRedirectFailed: true,
      }),
    );
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.PUBLISH_REDIRECT_FAILED,
      expect.objectContaining({ tenantId: MOCK_TENANT_ID }),
    );
  });

  it('lets a failed write with no redirects reach the caller', async () => {
    const failure = new Error();
    publishContentDocuments.mockRejectedValueOnce(failure);

    await expect(publish()).rejects.toBe(failure);
  });

  it('returns a refused document as the write reported it', async () => {
    const refusals = [
      { id: MOCK_CONTENT_DOCUMENT_ID, reason: CONTENT_WRITE_REFUSAL.NO_DRAFT },
    ];
    publishContentDocuments.mockResolvedValueOnce(errorResult(refusals));

    await expect(publish(MOCK_REDIRECT_WRITES)).resolves.toEqual(
      errorResult(refusals),
    );
  });

  it('returns the page’s own refusal before a refused redirect', async () => {
    const pageRefusal = {
      id: MOCK_CONTENT_DOCUMENT_ID,
      reason: CONTENT_WRITE_REFUSAL.NO_DRAFT,
    };
    publishContentDocuments.mockResolvedValueOnce(
      errorResult([
        pageRefusal,
        {
          id: MOCK_EXISTING_REDIRECT_ID,
          reason: CONTENT_WRITE_REFUSAL.NOT_FOUND,
        },
      ]),
    );

    await expect(publish(MOCK_REDIRECT_WRITES)).resolves.toEqual(
      errorResult([pageRefusal]),
    );
  });
});
