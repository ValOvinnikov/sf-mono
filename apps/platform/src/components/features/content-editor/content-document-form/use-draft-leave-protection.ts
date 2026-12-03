import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import { useUnsavedChangesGuard } from '@platform/context/unsaved-changes-provider';
import { useBeforeUnloadPrompt } from '@platform/utils/use-before-unload-prompt/use-before-unload-prompt';

import type { TGroupedDraftSave } from './draft-save-group';

type TDraftLeaveProtection = {
  save: TGroupedDraftSave;
  pageTitle: string;
};

export const useDraftLeaveProtection = ({
  save: { state, changeCount, isStuck, saveNow },
  pageTitle,
}: TDraftLeaveProtection) => {
  const isUnsaved = state !== CONTENT_DRAFT_SAVE_STATE.SAVED;

  useBeforeUnloadPrompt(isUnsaved);
  useUnsavedChangesGuard(
    isUnsaved
      ? {
          pageTitle,
          changeCount,
          save: saveNow,
          discard: () => undefined,
          saveBeforeLeaving: isStuck ? undefined : saveNow,
        }
      : null,
  );
};
