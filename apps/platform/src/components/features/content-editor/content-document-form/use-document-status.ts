import {
  CONTENT_DOCUMENT_STATUS,
  type TContentDocumentStatus,
} from '@platform/constants/content-editor';
import { useState } from 'react';

import type { useDraftAutosave } from './use-draft-autosave';

export const useDocumentStatus = (
  loadedStatus: TContentDocumentStatus,
  draftSave: ReturnType<typeof useDraftAutosave>,
) => {
  const [status, setStatus] = useState(loadedStatus);

  return {
    status:
      draftSave.savedAt && status === CONTENT_DOCUMENT_STATUS.PUBLISHED
        ? CONTENT_DOCUMENT_STATUS.CHANGED
        : status,
    markPublished: (revision: number) => {
      draftSave.markPublished(revision);
      setStatus(CONTENT_DOCUMENT_STATUS.PUBLISHED);
    },
  };
};
