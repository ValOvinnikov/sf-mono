import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import type { TMaybeUndefined, TReasonValues } from '@shinefold/config/types';

type TDraftSaveStateInput = {
  isSaving: boolean;
  changedElsewhere: TMaybeUndefined<TReasonValues>;
  failures: number;
  isSaved: boolean;
};

export const draftSaveState = ({
  isSaving,
  changedElsewhere,
  failures,
  isSaved,
}: TDraftSaveStateInput) => {
  if (isSaving) return CONTENT_DRAFT_SAVE_STATE.SAVING;
  if (changedElsewhere) return CONTENT_DRAFT_SAVE_STATE.UNSAVED;
  if (failures > 0) return CONTENT_DRAFT_SAVE_STATE.FAILED;
  return isSaved
    ? CONTENT_DRAFT_SAVE_STATE.SAVED
    : CONTENT_DRAFT_SAVE_STATE.UNSAVED;
};
