import { useDraftAutosave } from '@platform/components/features/content-editor/content-document-form';
import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { saveContentDraftAction } from '@platform/server/content/save-content-draft-action';
import type { TContentEditorDocument } from '@platform/server/content-editor/load-content-editor-document';
import { isOutcomeSuccess } from '@shinefold/config';
import { useEffect, useState } from 'react';

import { useGuidePublishContext } from './guide-publish-context';

export const useGuidePageDraft = (
  tenantId: string,
  { document: loadedDocument, revision }: TContentEditorDocument,
  isEnabled: boolean,
  onSaved?: () => void,
) => {
  const [document, setDocument] = useState(loadedDocument);
  const { noteEdit, noteSave, registerFlush } = useGuidePublishContext();
  const pageId = loadedDocument._id;
  const draftSave = useDraftAutosave({
    document,
    revision,
    saveDraft: async (input) => {
      const result = await saveContentDraftAction(
        tenantId,
        CONTENT_SECTION.PAGES,
        loadedDocument._id,
        input,
      );
      if (isOutcomeSuccess(result)) {
        noteSave(pageId, {
          revision: result.revision,
          hasDraft: !result.matchesPublished,
        });
        onSaved?.();
      }
      return result;
    },
    isEnabled,
  });

  useEffect(
    () => registerFlush(pageId, draftSave.flush),
    [registerFlush, pageId, draftSave.flush],
  );

  return {
    document,
    draftSave,
    setField: (field: string, value: unknown) => {
      setDocument((current) => ({ ...current, [field]: value }));
      draftSave.noteChange();
      noteEdit(pageId);
    },
  };
};

export type TGuidePageDraft = ReturnType<typeof useGuidePageDraft>;
