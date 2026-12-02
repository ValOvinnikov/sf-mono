import type { TMaybeUndefined } from '@shinefold/config/types';
import { CONTENT_WRITE_REFUSAL } from '@shinefold/db/constants';
import type { TContentDocumentLastSave } from '@shinefold/db/queries/content-documents/content-document-last-save';
import {
  publishContentDocuments,
  type TPublishedContentDocument,
} from '@shinefold/db/queries/content-documents/publish-content-documents';
import { errorResult, okResult, type TResult } from '@shinefold/utils';

export type TPublishContentDocumentResult = TResult<
  TPublishedContentDocument,
  TMaybeUndefined<TContentDocumentLastSave>
>;

export async function publishContentDocument(
  tenantId: string,
  id: string,
  revision: number,
  userId: string,
): Promise<TPublishContentDocumentResult> {
  const result = await publishContentDocuments(
    tenantId,
    [{ id, revision }],
    userId,
  );
  if (result.ok) {
    const [published] = result.data.documents;

    return published ? okResult(published) : errorResult(undefined);
  }

  const [refusal] = result.error;

  return errorResult(
    refusal?.reason === CONTENT_WRITE_REFUSAL.REVISION_MOVED
      ? refusal.lastSave
      : undefined,
  );
}
