import type { TReasonValues } from '@shinefold/config/types';
import type { TContentDocumentLastSave } from '@shinefold/db/queries/content-documents';

export const changedElsewhereValues = ({
  revision,
  updatedAt,
  updatedByName,
}: TContentDocumentLastSave): TReasonValues => ({
  revision,
  savedAt: updatedAt.getTime(),
  ...(updatedByName && { savedBy: updatedByName }),
});
