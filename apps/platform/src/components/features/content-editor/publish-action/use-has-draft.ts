import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_DRAFT_SAVE_STATE } from '@platform/constants/content-draft-save';
import { isLiveContentStatus } from '@platform/utils/content-document-status/content-document-status';

import { usePublishSet } from './publish-set-context';
import { useSectionPublish } from './use-section-publish';

export const useHasDraft = () => {
  const { status, draftSave } = useContentDocumentForm();
  const { hasSectionDraft } = useSectionPublish();
  const publishSet = usePublishSet();

  return (
    (Boolean(publishSet) && hasSectionDraft) ||
    !isLiveContentStatus(status) ||
    draftSave.state !== CONTENT_DRAFT_SAVE_STATE.SAVED
  );
};
