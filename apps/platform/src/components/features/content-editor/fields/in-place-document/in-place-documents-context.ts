import type { TLoadContentDocument } from '@platform/server/content/load-content-document-action';
import type { TSaveContentDraftInput } from '@platform/server/content/save-content-draft-input';
import type { TSaveContentDraftResult } from '@platform/server/content/save-content-draft-result';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

export type TInPlaceDocumentActions = {
  loadDocument: TLoadContentDocument;
  saveDraft: (
    documentId: string,
    input: TSaveContentDraftInput,
  ) => Promise<TSaveContentDraftResult>;
};

export const InPlaceDocumentsContext =
  createContext<TMaybeUndefined<TInPlaceDocumentActions>>(undefined);

export const useInPlaceDocuments = (): TInPlaceDocumentActions => {
  const actions = useContext(InPlaceDocumentsContext);

  if (!actions) {
    throw new Error(
      'useInPlaceDocuments must be used within InPlaceDocumentsContext',
    );
  }

  return actions;
};
