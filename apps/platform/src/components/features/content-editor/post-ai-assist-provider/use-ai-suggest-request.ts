'use client';

import { useContentDocumentForm } from '@platform/components/features/content-editor/content-document-form';
import { AI_SUGGEST_REFUSAL } from '@platform/constants/ai-assistance';
import type { TAiSuggestions } from '@platform/server/content/ai-suggestions';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { isOutcomeRefused, isOutcomeSuccess } from '@shinefold/config';
import { hasLength, isOneOf } from '@shinefold/utils/primitives';
import { useState } from 'react';
import { difference } from 'remeda';

type TAiSuggestRequestOptions<TSlot extends string> = {
  ask: (language: string, slots: TSlot[]) => ReturnType<TSuggestPostFields>;
  answeredOf: (suggestions: TAiSuggestions, slots: TSlot[]) => TSlot[];
  onAllowanceChanged: () => void;
};

const ALLOWANCE_REFUSALS = [
  AI_SUGGEST_REFUSAL.ALLOWANCE_USED,
  AI_SUGGEST_REFUSAL.AI_OFF,
];

export const useAiSuggestRequest = <TSlot extends string>({
  ask,
  answeredOf,
  onAllowanceChanged,
}: TAiSuggestRequestOptions<TSlot>) => {
  const { language, draftSave, rememberReferences } = useContentDocumentForm();
  const [writing, setWriting] = useState<readonly TSlot[]>([]);
  const [failed, setFailed] = useState<readonly TSlot[]>([]);

  const settle = (requested: readonly TSlot[], answered: TSlot[]) => {
    setWriting((current) => difference(current, requested));
    setFailed((current) => [...current, ...difference(requested, answered)]);
  };

  return {
    writing,
    failed,
    forget: (slot: TSlot) =>
      setFailed((current) =>
        current.includes(slot)
          ? current.filter((each) => each !== slot)
          : current,
      ),
    request: async (
      slots: readonly TSlot[],
      onSuggested: (suggestions: TAiSuggestions) => void,
    ): Promise<TSlot[]> => {
      const requested = difference(slots, writing);
      if (!hasLength(requested)) return [];

      setWriting((current) => [...current, ...requested]);
      setFailed((current) => difference(current, requested));
      await draftSave.saveNow();
      const result = await ask(language, requested).catch(() => undefined);

      if (result && isOutcomeSuccess(result)) {
        const { suggestions, terms } = result;
        rememberReferences(terms);
        const answered = answeredOf(suggestions, requested);
        settle(requested, answered);
        onSuggested(suggestions);
        onAllowanceChanged();
        return answered;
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
