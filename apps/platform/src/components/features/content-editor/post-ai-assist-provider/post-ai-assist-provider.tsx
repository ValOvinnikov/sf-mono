'use client';

import { ContentFieldAssistContext } from '@platform/components/features/content-editor/content-document-form';
import type { TPostSummaryControl } from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import {
  AI_TEXT_FIELD_PATH,
  AI_TEXT_FIELDS,
} from '@platform/constants/post-editor';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import type { TContentPath } from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { useTranslations } from 'next-intl';
import { createContext, useContext, useId } from 'react';
import { isDeepEqual } from 'remeda';

import { toAiFieldAssist } from './to-ai-field-assist';
import { type TPostAiFields, usePostAiFields } from './use-post-ai-fields';

export type TPostAiAssistSetup = {
  suggest: TSuggestPostFields;
  plansHref?: string;
};

type TPostAiAssistContext = {
  ai: TPostAiFields;
  plansHref: TMaybeUndefined<string>;
};

const PostAiAssistContext =
  createContext<TMaybeUndefined<TPostAiAssistContext>>(undefined);

export const usePostAiAssist = (): TPostAiAssistContext => {
  const value = useContext(PostAiAssistContext);

  if (!value) {
    throw new Error('usePostAiAssist must be used within PostAiAssistProvider');
  }

  return value;
};

type TPostAiAssistProviderProps = IWithChildren & {
  summary: TPostSummaryControl;
  setup: TPostAiAssistSetup;
};

const aiTextFieldAt = (path: TContentPath) =>
  AI_TEXT_FIELDS.find((field) => isDeepEqual(AI_TEXT_FIELD_PATH[field], path));

export const PostAiAssistProvider = ({
  summary,
  setup: { suggest, plansHref },
  children,
}: TPostAiAssistProviderProps) => {
  const t = useTranslations('postEditor.aiAssist');
  const ai = usePostAiFields(summary, suggest);
  const idPrefix = useId();
  const placeholder = ai.isUsedUp ? t('usedUpPlaceholder') : t('placeholder');

  const findAssist = (path: TContentPath) => {
    const field = aiTextFieldAt(path);
    if (!field || !ai.isOffered(field)) return undefined;

    return toAiFieldAssist({
      field,
      ai,
      usedUpId: `${idPrefix}${field}`,
      plansHref,
      placeholder,
    });
  };

  return (
    <PostAiAssistContext value={{ ai, plansHref }}>
      <ContentFieldAssistContext value={findAssist}>
        {children}
      </ContentFieldAssistContext>
    </PostAiAssistContext>
  );
};
