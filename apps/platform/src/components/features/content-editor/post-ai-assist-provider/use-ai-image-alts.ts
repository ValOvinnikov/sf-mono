'use client';

import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import type { TMaybeNull } from '@shinefold/config/types';
import { isUndefined } from '@shinefold/utils/primitives';

import { useAiSuggestRequest } from './use-ai-suggest-request';

const { IMAGE_ALT } = AI_ASSIST_FIELD;

type TAiImageAltsOptions = {
  suggest: TSuggestPostFields;
  isAiOff: boolean;
  onAllowanceChanged: () => void;
};

export const useAiImageAlts = ({
  suggest,
  isAiOff,
  onAllowanceChanged,
}: TAiImageAltsOptions) => {
  const { writing, failed, forget, request } = useAiSuggestRequest<string>({
    ask: (language, [imageKey]) => suggest(language, [IMAGE_ALT], imageKey),
    answeredOf: (suggestions, imageKeys) =>
      isUndefined(suggestions[IMAGE_ALT]) ? [] : imageKeys,
    onAllowanceChanged,
  });

  return {
    isOffered: !isAiOff,
    isWriting: (imageKey: string) => writing.includes(imageKey),
    hasFailed: (imageKey: string) => failed.includes(imageKey),
    forget,
    suggest: (imageKey: string, write: (alt: TMaybeNull<string>) => void) =>
      request([imageKey], (suggestions) => {
        const alt = suggestions[IMAGE_ALT];
        if (!isUndefined(alt)) write(alt);
      }),
  };
};

export type TAiImageAlts = ReturnType<typeof useAiImageAlts>;
