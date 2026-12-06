'use client';

import { usePostAiAssist } from '@platform/components/features/content-editor/post-ai-assist-provider';
import { PublishPromptContext } from '@platform/components/features/content-editor/publish-action';
import type { IWithChildren } from '@shinefold/config/react';
import { hasLength } from '@shinefold/utils/primitives';

import { AiPublishDialog } from './ai-publish-dialog';

export const AiPublishPrompt = ({ children }: IWithChildren) => {
  const { ai } = usePostAiAssist();

  return (
    <PublishPromptContext
      value={{
        isAsked: ai.isAutomatic && !ai.isUsedUp && hasLength(ai.fillable),
        render: (props) => <AiPublishDialog {...props} />,
      }}
    >
      {children}
    </PublishPromptContext>
  );
};
