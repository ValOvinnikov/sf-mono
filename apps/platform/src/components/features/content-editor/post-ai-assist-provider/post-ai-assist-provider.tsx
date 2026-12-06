'use client';

import { ContentFieldAssistContext } from '@platform/components/features/content-editor/content-document-form';
import { ImageAltAssistContext } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/image/image-alt-assist-context';
import type { TPostSummaryControl } from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import {
  AI_SUGGEST_FIELD_PATH,
  AI_SUGGEST_FIELDS,
  type TAiSuggestField,
} from '@platform/constants/post-editor';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import type { TContentPath } from '@shinefold/config/content-model';
import type { IWithChildren } from '@shinefold/config/react';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { isDeepEqual } from 'remeda';

import { PostAiAssistContext } from './post-ai-assist-context';
import { toAiFieldAssist } from './to-ai-field-assist';
import { useAiImageAlts } from './use-ai-image-alts';
import { useAiPublishReport } from './use-ai-publish-report';
import { usePostAiFields } from './use-post-ai-fields';

export type TPostAiAssistSetup = {
  suggest: TSuggestPostFields;
  plansHref?: string;
};

type TPostAiAssistProviderProps = IWithChildren & {
  summary: TPostSummaryControl;
  setup: TPostAiAssistSetup;
};

const aiSuggestFieldAt = (path: TContentPath) =>
  AI_SUGGEST_FIELDS.find((field) =>
    isDeepEqual(AI_SUGGEST_FIELD_PATH[field], path),
  );

export const PostAiAssistProvider = ({
  summary,
  setup: { suggest, plansHref },
  children,
}: TPostAiAssistProviderProps) => {
  const t = useTranslations('postEditor.aiAssist');
  const ai = usePostAiFields(summary, suggest);
  const imageAlts = useAiImageAlts(suggest, () => void summary.reload());
  const publishReport = useAiPublishReport();
  const idPrefix = useId();

  const findAssist = (path: TContentPath) => {
    const field = aiSuggestFieldAt(path);
    if (!field || !ai.isOffered(field)) return undefined;

    return toAiFieldAssist({
      field,
      ai,
      placeholder: ai.isUsedUp
        ? t('usedUpPlaceholder', { field })
        : t('placeholder', { field }),
    });
  };
  const usedUpIdOf = (field: TAiSuggestField) => `${idPrefix}${field}`;

  return (
    <PostAiAssistContext value={{ ai, plansHref, usedUpIdOf, publishReport }}>
      <ContentFieldAssistContext value={findAssist}>
        <ImageAltAssistContext
          value={summary.current.isAiOff ? null : imageAlts}
        >
          {children}
        </ImageAltAssistContext>
      </ContentFieldAssistContext>
    </PostAiAssistContext>
  );
};
