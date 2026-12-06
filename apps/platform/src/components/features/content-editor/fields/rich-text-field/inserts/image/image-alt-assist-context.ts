'use client';

import type { TMaybeNull, TMaybeUndefined } from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';
import { createContext, useContext } from 'react';

export type TImageAltAssist = {
  isWriting: (imageKey: string) => boolean;
  hasFailed: (imageKey: string) => boolean;
  suggest: (
    imageKey: string,
    write: (alt: TMaybeNull<string>) => void,
  ) => Promise<void>;
};

/** `null` where no editor offers AI alt text, as every form but a post's with AI on. */
export const ImageAltAssistContext =
  createContext<TMaybeUndefined<TMaybeNull<TImageAltAssist>>>(undefined);

export const useImageAltAssist = (): TMaybeNull<TImageAltAssist> => {
  const value = useContext(ImageAltAssistContext);

  if (isUndefined(value)) {
    throw new Error(
      'useImageAltAssist must be used within ContentDocumentFormProvider',
    );
  }

  return value;
};
