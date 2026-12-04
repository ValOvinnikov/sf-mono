import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import { isLiveContentStatus } from '@platform/utils/content-document-status/content-document-status';

export const useHasDraft = () => {
  const { status, draftSave } = useContentDocumentForm();

  return (
    !isLiveContentStatus(status) ||
    draftSave.state !== CONTENT_DRAFT_SAVE_STATE.SAVED
  );
};
