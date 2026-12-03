'use client';

import { useEditorDraftSave } from '@platform/components/features/content-editor/content-document-form';
import { SaveStatus } from '@platform/components/features/content-editor/save-status';

export const DraftSaveStatus = () => {
  const {
    combined: { state, savedAt, saveNow },
  } = useEditorDraftSave();

  return (
    <SaveStatus
      state={state}
      savedAt={savedAt}
      isDraft={true}
      onRetry={() => void saveNow()}
    />
  );
};
