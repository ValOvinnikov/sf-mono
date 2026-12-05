'use client';

import { ContentFieldAssistContext } from '@platform/components/features/content-editor/content-document-form';
import type { TPostSummaryControl } from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import {
  AI_TEXT_FIELD_PATH,
  AI_TEXT_FIELDS,
  type TAiTextField,
} from '@platform/constants/post-editor';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import type { TContentPath } from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { isDeepEqual } from 'remeda';

import { PostAiAssistContext } from './post-ai-assist-context';
import { toAiFieldAssist } from './to-ai-field-assist';
import { usePostAiFields } from './use-post-ai-fields';

export type TPostAiAssistSetup = {
  suggest: TSuggestPostFields;
  plansHref?: string;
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

  const findAssist = (path: TContentPath) => {
    const field = aiTextFieldAt(path);
    if (!field || !ai.isOffered(field)) return undefined;

    return toAiFieldAssist({
      field,
      ai,
      placeholder: ai.isUsedUp
        ? t('usedUpPlaceholder', { field })
        : t('placeholder', { field }),
    });
  };
  const usedUpIdOf = (field: TAiTextField) => `${idPrefix}${field}`;

  return (
    <PostAiAssistContext value={{ ai, plansHref, usedUpIdOf }}>
      <ContentFieldAssistContext value={findAssist}>
        {children}
      </ContentFieldAssistContext>
    </PostAiAssistContext>
  );
};
