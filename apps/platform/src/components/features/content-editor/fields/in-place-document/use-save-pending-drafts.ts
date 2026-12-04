import { useEditorDraftSave } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';

export const useSavePendingDrafts = () => {
  const { combined } = useEditorDraftSave();

  return async (): Promise<boolean> =>
    combined.state === CONTENT_DRAFT_SAVE_STATE.SAVED || combined.saveNow();
};
