'use client';

import type { TPostSummaryControl } from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import {
  AI_SEO_FIELDS,
  AI_TEXT_FIELDS,
  type TAiTextField,
} from '@platform/constants/post-editor';
import type { TAiTextSuggestions } from '@platform/server/content/request-post-suggestions';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { hasLength } from '@shinefold/utils/primitives';
import { useEffect, useRef } from 'react';
import { unique } from 'remeda';

import { useAiSuggestRequest } from './use-ai-suggest-request';
import { useAiTextFields } from './use-ai-text-fields';

export const usePostAiFields = (
  summary: TPostSummaryControl,
  suggest: TSuggestPostFields,
) => {
  const textFields = useAiTextFields();
  const latest = useRef(textFields);
  useEffect(() => {
    latest.current = textFields;
  });
  const { fields, marked, setMarked } = textFields;
  const {
    current: { isAiOff, allowance },
    reload,
  } = summary;
  const { writing, failed, forget, request } = useAiSuggestRequest({
    suggest,
    onSuggested: (suggestions: TAiTextSuggestions) => {
      const { fields: nowFields, marked: nowMarked } = latest.current;
      const filled = AI_TEXT_FIELDS.filter((field) => suggestions[field]);
      filled.forEach((field) => nowFields[field]?.setText(suggestions[field]));
      latest.current.setMarked(unique([...nowMarked, ...filled]));
    },
    onAllowanceChanged: () => void reload(),
  });
  const unmark = (field: TAiTextField) => {
    if (marked.includes(field)) {
      setMarked(marked.filter((each) => each !== field));
    }
  };
  const isOffered = (field: TAiTextField) => {
    const state = fields[field];
    return Boolean(state && !state.isReadOnly && !isAiOff);
  };
  const canSuggest = (field: TAiTextField) =>
    isOffered(field) &&
    (!hasLength(fields[field]?.text) || marked.includes(field));
  const emptySeoFields = AI_SEO_FIELDS.filter(
    (field) =>
      isOffered(field) &&
      !hasLength(fields[field]?.text) &&
      !writing.includes(field),
  );

  return {
    allowance,
    isUsedUp: allowance.left <= 0,
    isOffered,
    canSuggest,
    isMarked: (field: TAiTextField) =>
      isOffered(field) && marked.includes(field),
    isWriting: (field: TAiTextField) => writing.includes(field),
    hasFailed: (field: TAiTextField) => failed.includes(field),
    seo: {
      isOffered: AI_SEO_FIELDS.some(isOffered),
      empty: emptySeoFields,
      toReviewCount: AI_SEO_FIELDS.filter(
        (field) => isOffered(field) && marked.includes(field),
      ).length,
      isWriting: AI_SEO_FIELDS.some((field) => writing.includes(field)),
    },
    suggest: (requested: readonly TAiTextField[]) =>
      request(requested.filter(canSuggest).slice(0, allowance.left)),
    keep: unmark,
    clear: (field: TAiTextField) => {
      fields[field]?.setText(undefined);
      unmark(field);
      forget(field);
    },
    typed: (field: TAiTextField) => {
      unmark(field);
      forget(field);
    },
  };
};

export type TPostAiFields = ReturnType<typeof usePostAiFields>;
