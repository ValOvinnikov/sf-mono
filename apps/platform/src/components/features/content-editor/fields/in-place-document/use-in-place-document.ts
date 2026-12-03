import type { TReloadContentDocumentResult } from '@platform/server/content/reload-content-document';
import {
  settleAction,
  type TUnreachedAction,
} from '@platform/utils/settle-action/settle-action';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useEffect, useState } from 'react';

import { useInPlaceDocuments } from './in-place-documents-context';

export const useInPlaceDocument = (documentId: string) => {
  const { loadDocument } = useInPlaceDocuments();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] =
    useState<
      TMaybeUndefined<TReloadContentDocumentResult | TUnreachedAction>
    >();

  useEffect(() => {
    let isCurrent = true;
    void settleAction(loadDocument(documentId)).then((loaded) => {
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
