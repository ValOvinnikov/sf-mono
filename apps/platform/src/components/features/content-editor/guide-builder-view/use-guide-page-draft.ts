import { useDraftAutosave } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { useState } from 'react';

export const useGuidePageDraft = (
  tenantId: string,
  { document: loadedDocument, revision }: TContentEditorDocument,
  isEnabled: boolean,
) => {
  const [document, setDocument] = useState(loadedDocument);
  const draftSave = useDraftAutosave({
    document,
    revision,
    saveDraft: (input) =>
      saveContentDraftAction(
        tenantId,
        CONTENT_SECTION.PAGES,
        loadedDocument._id,
        input,
      ),
    isEnabled,
  });

  return {
    document,
    draftSave,
    setField: (field: string, value: unknown) => {
      setDocument((current) => ({ ...current, [field]: value }));
      draftSave.noteChange();
    },
  };
};

export type TGuidePageDraft = ReturnType<typeof useGuidePageDraft>;
