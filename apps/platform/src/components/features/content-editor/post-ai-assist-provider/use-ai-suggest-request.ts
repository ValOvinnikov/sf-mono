'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { AI_SUGGEST_REFUSAL } from '@platform/constants/ai-assistance';
import type { TAiTextField } from '@platform/constants/post-editor';
import type { TAiTextSuggestions } from '@platform/server/content/request-post-suggestions';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { hasLength, isOneOf } from '@shinefold/utils/primitives';
import { useState } from 'react';
import { difference } from 'remeda';

type TAiSuggestRequestOptions = {
  suggest: TSuggestPostFields;
  onSuggested: (suggestions: TAiTextSuggestions) => void;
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
  const { language, draftSave } = useContentDocumentForm();
  const [writing, setWriting] = useState<readonly TAiTextField[]>([]);
  const [failed, setFailed] = useState<readonly TAiTextField[]>([]);

  const settle = (
    requested: readonly TAiTextField[],
    filled: TAiTextField[],
  ) => {
    setWriting((current) => difference(current, requested));
    setFailed((current) => [...current, ...difference(requested, filled)]);
  };

  return {
    writing,
    failed,
    forget: (field: TAiTextField) =>
      setFailed((current) =>
        current.includes(field)
          ? current.filter((each) => each !== field)
          : current,
      ),
    request: async (fields: readonly TAiTextField[]) => {
      const requested = difference(fields, writing);
      if (!hasLength(requested)) return;

      setWriting((current) => [...current, ...requested]);
      setFailed((current) => difference(current, requested));
      await draftSave.saveNow();
      const result = await suggest(language, requested).catch(() => undefined);

      if (result && isOutcomeSuccess(result)) {
        const { suggestions } = result;
        settle(
          requested,
          requested.filter((field) => suggestions[field]),
        );
        onSuggested(suggestions);
        onAllowanceChanged();
        return;
      }
      if (
        result &&
        isOutcomeRefused(result) &&
        isOneOf(ALLOWANCE_REFUSALS, result.reason)
      ) {
        setWriting((current) => difference(current, requested));
        onAllowanceChanged();
        return;
      }
      settle(requested, []);
    },
  };
};
