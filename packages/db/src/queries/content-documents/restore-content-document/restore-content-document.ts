import { ERROR_CODE, type TErrorCode } from '@shinefold/config/constants';
import {
  changeContentDocumentTrashState,
  type TContentDocumentPublishedCopy,
} from '@shinefold/db/queries/content-documents/content-document-trash';
import { errorResult, okResult, type TResult } from '@shinefold/utils';

export async function restoreContentDocument(
  tenantId: string,
  id: string,
): Promise<TResult<TContentDocumentPublishedCopy, TErrorCode>> {
  const restored = await changeContentDocumentTrashState(tenantId, id, {
    deletedAt: null,
    deletedBy: null,
  });

  return restored ? okResult(restored) : errorResult(ERROR_CODE.DB_NOT_FOUND);
}
