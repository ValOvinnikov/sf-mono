import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { changedElsewhereValues } from '@platform/server/content/changed-elsewhere-values';
import { followPageTitlesOnPublish } from '@platform/server/content/follow-page-titles-on-publish';
import { publishWithRedirects } from '@platform/server/content/landing-redirects/publish-with-redirects';
import type { TPublishRedirectFailure } from '@platform/server/content/publish-content-result';
import { recordContentPublished } from '@platform/server/content/record-content-audit-event';
import { revalidatePublished } from '@platform/server/content/revalidate-published';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import type {
  TContentWriteRefusal,
  TRedirectWrites,
} from '@shinefold/db/queries/content-documents';
import { errorResult, okResult, type TResult } from '@shinefold/utils';

import type { TPublishedSetDocument } from './publish-set-types';

export const writeRefusal = (refusals: readonly TContentWriteRefusal[]) => {
  const moved = refusals.find(
    (refusal) => refusal.reason === CONTENT_WRITE_REFUSAL.REVISION_MOVED,
  );

  return moved?.reason === CONTENT_WRITE_REFUSAL.REVISION_MOVED
    ? refusedOutcome(CONTENT_PUBLISH_REFUSAL.CHANGED_ELSEWHERE, {
        ...changedElsewhereValues(moved.lastSave),
        documentId: moved.id,
      })
    : refusedOutcome(CONTENT_PUBLISH_REFUSAL.NOTHING_TO_PUBLISH);
};

type TListedDocumentsPublish = {
  tenantId: string;
  userId: string;
  rootId: string;
  listed: readonly TPublishedSetDocument[];
  redirects?: TRedirectWrites;
};

export const publishListedDocuments = async ({
  tenantId,
  userId,
  rootId,
  listed,
  redirects: redirectWrites,
}: TListedDocumentsPublish): Promise<
  TResult<
    TPublishedSetDocument[],
    ReturnType<typeof writeRefusal> | TPublishRedirectFailure
  >
> => {
  const published = await publishWithRedirects(
    tenantId,
    userId,
    listed,
    redirectWrites,
  );
  if (!published.ok) {
    const { error } = published;
    return errorResult(Array.isArray(error) ? writeRefusal(error) : error);
  }

  const { documents, redirects } = published.data;
  await Promise.all(
    [...documents, ...redirects].map((change) =>
      revalidatePublished(tenantId, change),
    ),
  );
  await recordContentPublished(tenantId, { rootId, documents, redirects });
  await followPageTitlesOnPublish(tenantId, userId, documents);
  return okResult(documents.map(({ id, revision }) => ({ id, revision })));
};
