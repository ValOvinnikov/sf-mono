'use client';

import type { TAiSuggestField } from '@platform/constants/post-editor';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { createContext, useContext } from 'react';

import type { useAiPublishReport } from './use-ai-publish-report';
import type { TPostAiFields } from './use-post-ai-fields';

type TPostAiAssistContext = {
  ai: TPostAiFields;
  plansHref: TMaybeUndefined<string>;
  usedUpIdOf: (field: TAiSuggestField) => string;
  publishReport: ReturnType<typeof useAiPublishReport>;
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
