import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import { useUnsavedChangesGuard } from '@platform/context/unsaved-changes-provider';
import { countChangedFields } from '@platform/utils/count-changed-fields/count-changed-fields';
import { useBeforeUnloadPrompt } from '@platform/utils/use-before-unload-prompt/use-before-unload-prompt';
import type { TContentDocument } from '@shinefold/config/types';

import type { useDraftAutosave } from './use-draft-autosave';

type TDraftLeaveProtection = {
  autosave: ReturnType<typeof useDraftAutosave>;
  document: TContentDocument;
  pageTitle: string;
};

export const useDraftLeaveProtection = ({
  autosave: { state, savedDocument, changedElsewhere, saveNow },
  document,
  pageTitle,
}: TDraftLeaveProtection) => {
  const isUnsaved = state !== CONTENT_DRAFT_SAVE_STATE.SAVED;
  const isSaveStuck =
    state === CONTENT_DRAFT_SAVE_STATE.FAILED || Boolean(changedElsewhere);

  useBeforeUnloadPrompt(isUnsaved);
  useUnsavedChangesGuard(
    isUnsaved
      ? {
          pageTitle,
          changeCount: Math.max(1, countChangedFields(savedDocument, document)),
          save: saveNow,
          discard: () => undefined,
          saveBeforeLeaving: isSaveStuck ? undefined : saveNow,
        }
      : null,
  );
};
