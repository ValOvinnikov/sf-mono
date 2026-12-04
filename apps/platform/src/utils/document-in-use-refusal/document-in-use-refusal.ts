import { CONTENT_TRASH_REFUSAL } from '@platform/constants/content-trash';
import type {
  TContentTrashResult,
  TDocumentInUseRefusal,
} from '@platform/server/content/content-trash-access';
import type { TRevertContentResult } from '@platform/server/content/revert-content-result';
import { isOutcomeRefused } from '@shinefold/config';

export const isDocumentInUseRefusal = (
  result: TContentTrashResult | TRevertContentResult,
): result is TDocumentInUseRefusal =>
  isOutcomeRefused(result) && result.reason === CONTENT_TRASH_REFUSAL.IN_USE;
