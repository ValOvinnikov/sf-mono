import { ERROR_CODE, type TErrorCode } from '@shinefold/config/constants';
import {
  changeContentDocumentTrashState,
  type TContentDocumentTrashChange,
} from '@shinefold/db/queries/content-documents/content-document-trash';
import { errorResult, okResult, type TResult } from '@shinefold/utils';

export async function moveContentDocumentToTrash(
  tenantId: string,
  id: string,
  userId: string,
): Promise<TResult<TContentDocumentTrashChange, TErrorCode>> {
  const moved = await changeContentDocumentTrashState(tenantId, id, {
    deletedAt: new Date(),
    deletedBy: userId,
  });

  return moved ? okResult(moved) : errorResult(ERROR_CODE.DB_NOT_FOUND);
}
