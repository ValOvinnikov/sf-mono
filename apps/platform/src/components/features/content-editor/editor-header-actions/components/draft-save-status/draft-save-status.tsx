'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { SaveStatus } from '@platform/components/features/content-editor/save-status';

export const DraftSaveStatus = () => {
  const {
    draftSave: { state, savedAt, saveNow },
  } = useContentDocumentForm();

  return (
    <SaveStatus
      state={state}
      savedAt={savedAt}
      isDraft={true}
      onRetry={() => void saveNow()}
    />
  );
};
