'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { AI_SUGGEST_REFUSAL } from '@platform/constants/ai-assistance';
import type { TAiSuggestField } from '@platform/constants/post-editor';
import type { TAiSuggestions } from '@platform/server/content/ai-suggestions';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { hasLength, isOneOf, isUndefined } from '@shinefold/utils/primitives';
import { useState } from 'react';
import { difference } from 'remeda';

type TAiSuggestRequestOptions = {
  suggest: TSuggestPostFields;
  onSuggested: (suggestions: TAiSuggestions) => void;
  onAllowanceChanged: () => void;
};

const ALLOWANCE_REFUSALS = [
  AI_SUGGEST_REFUSAL.ALLOWANCE_USED,
  AI_SUGGEST_REFUSAL.AI_OFF,
];

export const useAiSuggestRequest = ({
  suggest,
  onSuggested,
  onAllowanceChanged,
}: TAiSuggestRequestOptions) => {
  const { language, draftSave, rememberReferences } = useContentDocumentForm();
  const [writing, setWriting] = useState<readonly TAiSuggestField[]>([]);
  const [failed, setFailed] = useState<readonly TAiSuggestField[]>([]);

  const settle = (
    requested: readonly TAiSuggestField[],
    filled: TAiSuggestField[],
  ) => {
    setWriting((current) => difference(current, requested));
    setFailed((current) => [...current, ...difference(requested, filled)]);
  };

  return {
    writing,
    failed,
    forget: (field: TAiSuggestField) =>
      setFailed((current) =>
        current.includes(field)
          ? current.filter((each) => each !== field)
          : current,
      ),
    request: async (
      fields: readonly TAiSuggestField[],
    ): Promise<TAiSuggestField[]> => {
      const requested = difference(fields, writing);
      if (!hasLength(requested)) return [];

      setWriting((current) => [...current, ...requested]);
      setFailed((current) => difference(current, requested));
      await draftSave.saveNow();
      const result = await suggest(language, requested).catch(() => undefined);

      if (result && isOutcomeSuccess(result)) {
        const { suggestions, terms } = result;
        rememberReferences(terms);
        settle(
          requested,
          requested.filter((field) => !isUndefined(suggestions[field])),
        );
        onSuggested(suggestions);
        onAllowanceChanged();
        return requested.filter((field) => Boolean(suggestions[field]));
      }
      if (
        result &&
        isOutcomeRefused(result) &&
        isOneOf(ALLOWANCE_REFUSALS, result.reason)
      ) {
        setWriting((current) => difference(current, requested));
        onAllowanceChanged();
        return [];
      }
      settle(requested, []);
      return [];
    },
  };
};
