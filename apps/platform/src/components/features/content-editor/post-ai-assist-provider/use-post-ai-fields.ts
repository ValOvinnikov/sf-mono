'use client';

import type { TPostSummaryControl } from '@platform/components/features/content-editor/post-editor-view/use-post-summary';
import {
  AI_PUBLISH_FILL_FIELDS,
  AI_SEO_FIELDS,
  AI_TEXT_FIELDS,
  type TAiPublishFillField,
  type TAiSuggestField,
} from '@platform/constants/post-editor';
import type { TAiSuggestions } from '@platform/server/content/ai-suggestions';
import type { TSuggestPostFields } from '@platform/server/content/suggest-post-fields-action';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { hasLength, isOneOf } from '@shinefold/utils/primitives';
import { useEffect, useRef } from 'react';

import { applyAiSuggestions } from './apply-ai-suggestions';
import { useAiSuggestRequest } from './use-ai-suggest-request';
import { useAiTermFields } from './use-ai-term-fields';
import { useAiTextFields } from './use-ai-text-fields';

const { TOPIC, TAGS } = AI_ASSIST_FIELD;

export const usePostAiFields = (
  summary: TPostSummaryControl,
  suggest: TSuggestPostFields,
) => {
  const textFields = useAiTextFields();
  const terms = useAiTermFields();
  const latest = useRef({ textFields, terms });
  useEffect(() => {
    latest.current = { textFields, terms };
  });
  const { fields, marked, setMarked } = textFields;
  const {
    current: { isAiOff, isAiAutomatic, allowance },
    reload,
  } = summary;
  const { writing, failed, forget, request } =
    useAiSuggestRequest<TAiSuggestField>({
      ask: suggest,
      answeredOf: (suggestions, asked) =>
        asked.filter((field) => Boolean(suggestions[field])),
      onAllowanceChanged: () => void reload(),
    });
  const apply = (suggestions: TAiSuggestions) =>
    applyAiSuggestions(latest.current, suggestions);
  const unmark = (field: TAiSuggestField) => {
    if (marked.includes(field)) {
      setMarked(marked.filter((each) => each !== field));
    }
  };
  const stateOf = (field: TAiSuggestField) => {
    if (isOneOf(AI_TEXT_FIELDS, field)) return fields[field];
    return field === TOPIC ? terms.topic : terms.tags;
  };
  const isOffered = (field: TAiSuggestField) => {
    const state = stateOf(field);
    return Boolean(state && !state.isReadOnly && !isAiOff);
  };
  const isMarked = (field: TAiSuggestField) =>
    isOffered(field) && marked.includes(field);
  const isEmpty = (field: TAiSuggestField) =>
    isOneOf(AI_TEXT_FIELDS, field)
      ? !hasLength(fields[field]?.text)
      : field === TOPIC && Boolean(terms.topic?.isEmpty);
  const canSuggest = (field: TAiSuggestField) => {
    if (field === TOPIC) return false;
    if (field === TAGS) return isOffered(field);
    return isOffered(field) && (isEmpty(field) || marked.includes(field));
  };
  const isTopicAskable =
    isOffered(TOPIC) && (isEmpty(TOPIC) || marked.includes(TOPIC));
  const emptySeoFields = AI_SEO_FIELDS.filter(
    (field) => isOffered(field) && isEmpty(field) && !writing.includes(field),
  );

  return {
    allowance,
    isUsedUp: allowance.left <= 0,
    isAutomatic: isAiAutomatic && !isAiOff,
    fillable: AI_PUBLISH_FILL_FIELDS.filter(
      (field) => isOffered(field) && isEmpty(field) && !writing.includes(field),
    ),
    fill: (fields: readonly TAiPublishFillField[]) =>
      request(fields.slice(0, allowance.left), apply),
    isOffered,
    canSuggest,
    isMarked,
    hasSuggestion: (field: TAiSuggestField) =>
      field === TAGS ? Boolean(terms.tags?.isAnswered) : isMarked(field),
    isWriting: (field: TAiSuggestField) => writing.includes(field),
    hasFailed: (field: TAiSuggestField) => failed.includes(field),
    tags: terms.tags,
    seo: {
      isOffered: AI_SEO_FIELDS.some(isOffered),
      empty: emptySeoFields,
      toReviewCount: AI_SEO_FIELDS.filter(isMarked).length,
      isWriting: AI_SEO_FIELDS.some((field) => writing.includes(field)),
    },
    suggest: (requested: readonly TAiSuggestField[]) => {
      const asked = requested.filter(canSuggest).slice(0, allowance.left);
      return request(
        asked.includes(TAGS) && isTopicAskable ? [...asked, TOPIC] : asked,
        apply,
      );
    },
    keep: unmark,
    keepAll: () => setMarked([]),
    clear: (field: TAiSuggestField) => {
      if (isOneOf(AI_TEXT_FIELDS, field)) fields[field]?.setText(undefined);
      else if (field === TOPIC) terms.topic?.choose(null);
      unmark(field);
      forget(field);
    },
    typed: (field: TAiSuggestField) => {
      unmark(field);
      forget(field);
    },
  };
};

export type TPostAiFields = ReturnType<typeof usePostAiFields>;
