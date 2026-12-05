import {
  AI_ASSIST_FIELD,
  POST_TAGS_MAX,
  type TAiAssistField,
  type TMaybeUndefined,
} from '@shinefold/config';
import {
  hasLength,
  isNull,
  isOneOf,
  isString,
  isUndefined,
} from '@shinefold/utils/primitives';
import { AI_SUGGESTION_IMAGE_ALT_MAX_LENGTH } from '@web/constants/ai-suggestion';
import type { TSuggestionSource } from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source';
import {
  type TSuggestionTerm,
  toTermIds,
} from '@web/server/ai-suggestion/read-suggestion-source/suggestion-term';
import {
  isSuggestionTextField,
  SUGGESTION_TEXT_MAX_LENGTH,
  type TSuggestionChoiceField,
} from '@web/server/ai-suggestion/suggestion-fields/suggestion-fields';
import type { TFieldSuggestionOutput } from '@web/server/ai-suggestion/write-field-suggestions/write-field-suggestions';
import { fromEntries, unique, values } from 'remeda';

type TFieldSuggestion = string | string[] | null;

export type TFieldSuggestions = {
  suggestions: Partial<Record<TAiAssistField, TFieldSuggestion>>;
  unfilled: TAiAssistField[];
};

const toText = (value: unknown, maxLength: number): TMaybeUndefined<string> => {
  const text = isString(value) ? value.trim() : undefined;
  return hasLength(text) && text.length <= maxLength ? text : undefined;
};

const toTopic = (
  value: unknown,
  topics: readonly TSuggestionTerm[],
): TMaybeUndefined<TFieldSuggestion> => {
  if (!hasLength(topics) || isNull(value)) return null;
  return isOneOf(toTermIds(topics), value) ? value : undefined;
};

const toTags = (
  value: unknown,
  tags: readonly TSuggestionTerm[],
): TMaybeUndefined<TFieldSuggestion> => {
  if (!hasLength(tags)) return [];
  if (!Array.isArray(value)) return undefined;
  const ids = toTermIds(tags);
  return unique(value.filter((id) => isOneOf(ids, id))).slice(0, POST_TAGS_MAX);
};

const toImageAlt = (
  value: unknown,
  { image }: TSuggestionSource,
): TMaybeUndefined<TFieldSuggestion> => {
  if (!image) return undefined;
  if (isNull(value) || value === '') return null;
  return toText(value, AI_SUGGESTION_IMAGE_ALT_MAX_LENGTH);
};

const CHOICE_SUGGESTION: Record<
  TSuggestionChoiceField,
  (
    value: unknown,
    source: TSuggestionSource,
  ) => TMaybeUndefined<TFieldSuggestion>
> = {
  [AI_ASSIST_FIELD.TOPIC]: (value, { topics }) => toTopic(value, topics),
  [AI_ASSIST_FIELD.TAGS]: (value, { tags }) => toTags(value, tags),
  [AI_ASSIST_FIELD.IMAGE_ALT]: toImageAlt,
};

const toSuggestion = (
  field: TAiAssistField,
  value: unknown,
  source: TSuggestionSource,
): TMaybeUndefined<TFieldSuggestion> => {
  if (isSuggestionTextField(field)) {
    return toText(value, SUGGESTION_TEXT_MAX_LENGTH[field]);
  }
  return CHOICE_SUGGESTION[field](value, source);
};

export const toFieldSuggestions = (
  fields: readonly TAiAssistField[],
  source: TSuggestionSource,
  output: TFieldSuggestionOutput,
): TFieldSuggestions => {
  const answers = fields.map(
    (field) => [field, toSuggestion(field, output[field], source)] as const,
  );

  return {
    suggestions: fromEntries(
      answers.flatMap(([field, value]) =>
        isUndefined(value) ? [] : [[field, value] as const],
      ),
    ),
    unfilled: answers.flatMap(([field, value]) =>
      isUndefined(value) ? [field] : [],
    ),
  };
};

const isEmptySuggestion = (suggestion: TFieldSuggestion): boolean =>
  isNull(suggestion) || (Array.isArray(suggestion) && !hasLength(suggestion));

export const countUnspentAssists = ({
  suggestions,
  unfilled,
}: TFieldSuggestions): number =>
  unfilled.length + values(suggestions).filter(isEmptySuggestion).length;
