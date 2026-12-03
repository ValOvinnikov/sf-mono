'use client';

import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

type TReloadEditorDocument = () => Promise<boolean>;

export const EditorDocumentReloadContext =
  createContext<TMaybeUndefined<TReloadEditorDocument>>(undefined);

export const useReloadEditorDocument = (): TReloadEditorDocument => {
  const reload = useContext(EditorDocumentReloadContext);

  if (!reload) {
    throw new Error(
      'useReloadEditorDocument must be used within EditorDocumentProvider',
    );
  }

  return reload;
};
