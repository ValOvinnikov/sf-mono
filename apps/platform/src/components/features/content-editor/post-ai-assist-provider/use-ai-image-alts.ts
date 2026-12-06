'use client';

import type { TImageAltAssist } from '@platform/components/features/content-editor/fields/rich-text-field/inserts/image/image-alt-assist-context';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { isUndefined } from '@shinefold/utils/primitives';

import { useAiSuggestRequest } from './use-ai-suggest-request';

const { IMAGE_ALT } = AI_ASSIST_FIELD;

export const useAiImageAlts = (
  suggest: TSuggestPostFields,
  onAllowanceChanged: () => void,
): TImageAltAssist => {
  const { writing, failed, request } = useAiSuggestRequest<string>({
    ask: (language, [imageKey]) => suggest(language, [IMAGE_ALT], imageKey),
    answeredOf: (suggestions, imageKeys) =>
      isUndefined(suggestions[IMAGE_ALT]) ? [] : imageKeys,
    onAllowanceChanged,
  });

  return {
    isWriting: (imageKey) => writing.includes(imageKey),
    hasFailed: (imageKey) => failed.includes(imageKey),
    suggest: async (imageKey, write) => {
      await request([imageKey], (suggestions) => {
        const alt = suggestions[IMAGE_ALT];
        if (!isUndefined(alt)) write(alt);
      });
    },
  };
};
