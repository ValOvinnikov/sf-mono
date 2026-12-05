import 'server-only';

import { CONTENT_PUBLISH_REFUSAL } from '@platform/constants/content-publish';
import { changedElsewhereValues } from '@platform/server/content/changed-elsewhere-values';
import { revalidatePublished } from '@platform/server/content/revalidate-published';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { queries } from '@shinefold/db';
import { CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import type { TContentWriteRefusal } from '@shinefold/db/queries/content-documents';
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

export const publishListedDocuments = async (
  tenantId: string,
  userId: string,
  listed: readonly TPublishedSetDocument[],
): Promise<
  TResult<TPublishedSetDocument[], ReturnType<typeof writeRefusal>>
> => {
  const published = await queries.contentDocuments.publishContentDocuments(
    tenantId,
    listed,
    userId,
  );
  if (!published.ok) return errorResult(writeRefusal(published.error));

  const { documents } = published.data;
  await Promise.all(
    documents.map((document) => revalidatePublished(tenantId, document)),
  );
  return okResult(documents.map(({ id, revision }) => ({ id, revision })));
};
