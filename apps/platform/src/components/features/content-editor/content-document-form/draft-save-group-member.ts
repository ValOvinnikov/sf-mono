import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import { countChangedFields } from '@platform/utils/count-changed-fields/count-changed-fields';
import type { TContentDocument } from '@shinefold/config/types';

import type { TGroupedDocument, TGroupedDraftSave } from './draft-save-group';
import type { useDraftAutosave } from './use-draft-autosave';

export type TDraftSaveGroupMember = {
  draftSave: ReturnType<typeof useDraftAutosave>;
  document: TContentDocument;
  status: TContentDocumentStatus;
  markPublished: () => void;
};

export const ownDraftSave = ({
  draftSave: { state, savedAt, savedDocument, changedElsewhere, saveNow },
  document,
}: TDraftSaveGroupMember): TGroupedDraftSave => ({
  state,
  savedAt,
  changeCount:
    state === CONTENT_DRAFT_SAVE_STATE.SAVED
      ? 0
      : Math.max(1, countChangedFields(savedDocument, document)),
  isStuck:
    state === CONTENT_DRAFT_SAVE_STATE.FAILED || Boolean(changedElsewhere),
  saveNow,
});

export const ownDocument = ({
  draftSave: { flush, adoptRevision, noteChangedElsewhere },
  markPublished,
}: TDraftSaveGroupMember): TGroupedDocument => ({
  flush,
  settlePublished: (revision) => {
    adoptRevision(revision);
    markPublished();
  },
  noteChangedElsewhere,
});
