import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import type { TPublishRedirectFailure } from '@platform/server/content/publish-content-result';
import { revalidateContent } from '@platform/server/content/revalidate-content';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { ACTION_OUTCOME } from '@shinefold/config';
import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type {
  TContentDocumentAtRevision,
  TContentWriteRefusal,
  TPublishContentDocumentsResult,
  TRedirectWrites,
  TWrittenRedirect,
} from '@shinefold/db/queries/content-documents';
import { errorResult, okResult, type TResult } from '@shinefold/utils';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { partition } from 'remeda';

type TPublishedContent = Extract<
  TPublishContentDocumentsResult,
  { ok: true }
>['data'];

const PUBLISH_REDIRECT_FAILURE: TPublishRedirectFailure = {
  outcome: ACTION_OUTCOME.SERVER_ERROR,
  hasRedirectFailed: true,
};

const operationOf = ({ before, after }: TWrittenRedirect) => {
  if (!before) return SANITY_WEBHOOK_OPERATION.CREATE;
  return after
    ? SANITY_WEBHOOK_OPERATION.UPDATE
    : SANITY_WEBHOOK_OPERATION.DELETE;
};

const revalidateRedirects = (
  tenantId: string,
  redirects: readonly TWrittenRedirect[],
) =>
  Promise.all(
    redirects.map((redirect) =>
      revalidateContent({
        tenantId,
        operation: operationOf(redirect),
        before: redirect.before ?? null,
        after: redirect.after ?? null,
      }),
    ),
  );

const redirectIdsOf = (redirects: TMaybeUndefined<TRedirectWrites>) =>
  new Set(
    redirects
      ? [...redirects.create, ...redirects.update, ...redirects.remove].map(
          ({ id }) => id,
        )
      : [],
  );

export const publishWithRedirects = async (
  tenantId: string,
  userId: string,
  listed: readonly TContentDocumentAtRevision[],
  redirects?: TRedirectWrites,
): Promise<
  TResult<TPublishedContent, TContentWriteRefusal[] | TPublishRedirectFailure>
> => {
  const redirectIds = redirectIdsOf(redirects);
  const logContext = { tenantId, documentIds: listed.map(({ id }) => id) };
  let published: TPublishContentDocumentsResult;
  try {
    published = await queries.contentDocuments.publishContentDocuments(
      tenantId,
      listed,
      userId,
      redirects,
    );
  } catch (error) {
    if (redirectIds.size === 0) throw error;
    logger.error(CONTENT_EDITOR_LOG.PUBLISH_REDIRECT_FAILED, {
      ...logContext,
      ...toLoggableError(error),
    });
    return errorResult(PUBLISH_REDIRECT_FAILURE);
  }
  if (!published.ok) {
    const [redirectRefusals, documentRefusals] = partition(
      published.error,
      ({ id }) => redirectIds.has(id),
    );
    const [refused] = redirectRefusals;
    if (hasArrayGotItems(documentRefusals) || !refused) {
      return errorResult(documentRefusals);
    }
    logger.warn(CONTENT_EDITOR_LOG.PUBLISH_REDIRECT_FAILED, {
      ...logContext,
      redirectId: refused.id,
    });
    return errorResult(PUBLISH_REDIRECT_FAILURE);
  }

  await revalidateRedirects(tenantId, published.data.redirects);
  return okResult(published.data);
};
