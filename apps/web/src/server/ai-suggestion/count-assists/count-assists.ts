import {
  AI_ASSIST_FIELD,
  type TAiAssistField,
} from '@shinefold/config/constants';
import {
  hasLength,
  isNull,
  isOneOf,
  isUndefined,
} from '@shinefold/utils/primitives';
import type {
  TFieldSuggestion,
  TFieldSuggestions,
} from '@web/server/ai-suggestion/to-field-suggestions/to-field-suggestions';
import { keys } from 'remeda';

const ONE_ASSIST_PAIR: readonly TAiAssistField[] = [
  AI_ASSIST_FIELD.TOPIC,
  AI_ASSIST_FIELD.TAGS,
];

const toAssistGroups = (
  fields: readonly TAiAssistField[],
): TAiAssistField[][] => {
  const singles = fields.map((field) => [field]);
  if (!ONE_ASSIST_PAIR.every((field) => fields.includes(field))) return singles;
  return [
    [...ONE_ASSIST_PAIR],
    ...singles.filter(([field]) => !isOneOf(ONE_ASSIST_PAIR, field)),
  ];
};

export const countAssistsToClaim = (fields: readonly TAiAssistField[]) =>
  toAssistGroups(fields).length;

const isEmptySuggestion = (suggestion: TFieldSuggestion): boolean =>
  isNull(suggestion) || (Array.isArray(suggestion) && !hasLength(suggestion));

export const countUnspentAssists = ({
  suggestions,
  unfilled,
}: TFieldSuggestions): number => {
  const isUnspent = (field: TAiAssistField): boolean => {
    const suggestion = suggestions[field];
    return isUndefined(suggestion) || isEmptySuggestion(suggestion);
  };
  return toAssistGroups([...keys(suggestions), ...unfilled]).filter((group) =>
    group.every(isUnspent),
  ).length;
};
