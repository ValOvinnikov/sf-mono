import type { TReloadContentDocumentResult } from '@platform/server/content/reload-content-document';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { useEffect, useState } from 'react';

import { useInPlaceDocuments } from './in-place-documents-context';

export const useInPlaceDocument = (documentId: string) => {
  const { loadDocument } = useInPlaceDocuments();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] =
    useState<TMaybeUndefined<TReloadContentDocumentResult>>();

  useEffect(() => {
    let isCurrent = true;
    void loadDocument(documentId)
      .catch(() => toOutcome(ACTION_OUTCOME.SERVER_ERROR))
      .then((loaded) => {
        if (isCurrent) setResult(loaded);
      });
    return () => {
      isCurrent = false;
    };
  }, [loadDocument, documentId, attempt]);

  return {
    result,
    retry: () => {
      setResult(undefined);
      setAttempt((current) => current + 1);
    },
  };
};
