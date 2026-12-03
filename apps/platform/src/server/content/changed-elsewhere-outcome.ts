import { CONTENT_DRAFT_SAVE_REFUSAL } from '@platform/constants/content-draft-save';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import type { TContentDocumentLastSave } from '@shinefold/db/queries/content-documents';

export const changedElsewhereOutcome = ({
  revision,
  updatedAt,
  updatedByName,
}: TContentDocumentLastSave) =>
  refusedOutcome(CONTENT_DRAFT_SAVE_REFUSAL.CHANGED_ELSEWHERE, {
    revision,
    savedAt: updatedAt.getTime(),
    ...(updatedByName && { savedBy: updatedByName }),
  });
