'use client';

import type { TAiTextField } from '@platform/constants/post-editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

import type { TPostAiFields } from './use-post-ai-fields';

type TPostAiAssistContext = {
  ai: TPostAiFields;
  plansHref: TMaybeUndefined<string>;
  usedUpIdOf: (field: TAiTextField) => string;
};

export const PostAiAssistContext =
  createContext<TMaybeUndefined<TPostAiAssistContext>>(undefined);

export const usePostAiAssist = (): TPostAiAssistContext => {
  const value = useContext(PostAiAssistContext);

  if (!value) {
    throw new Error('usePostAiAssist must be used within PostAiAssistProvider');
  }

  return value;
};
