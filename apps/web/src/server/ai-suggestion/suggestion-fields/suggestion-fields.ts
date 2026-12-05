import {
  AI_ASSIST_FIELD,
  SEO_META_DESCRIPTION_MAX_LENGTH,
  SEO_META_TITLE_MAX_LENGTH,
  SEO_OG_DESCRIPTION_MAX_LENGTH,
  SEO_OG_TITLE_MAX_LENGTH,
  type TAiAssistField,
} from '@shinefold/config/constants';
import { isOneOf } from '@shinefold/utils/primitives';
import { AI_SUGGESTION_INTRODUCTION_MAX_LENGTH } from '@web/constants/ai-suggestion';
import { keys } from 'remeda';

export const SUGGESTION_TEXT_MAX_LENGTH = {
  [AI_ASSIST_FIELD.INTRODUCTION]: AI_SUGGESTION_INTRODUCTION_MAX_LENGTH,
  [AI_ASSIST_FIELD.META_TITLE]: SEO_META_TITLE_MAX_LENGTH,
  [AI_ASSIST_FIELD.META_DESCRIPTION]: SEO_META_DESCRIPTION_MAX_LENGTH,
  [AI_ASSIST_FIELD.SOCIAL_TITLE]: SEO_OG_TITLE_MAX_LENGTH,
  [AI_ASSIST_FIELD.SOCIAL_DESCRIPTION]: SEO_OG_DESCRIPTION_MAX_LENGTH,
} as const;

export type TSuggestionTextField = keyof typeof SUGGESTION_TEXT_MAX_LENGTH;

export type TSuggestionChoiceField = Exclude<
  TAiAssistField,
  TSuggestionTextField
>;

const SUGGESTION_TEXT_FIELDS = keys(SUGGESTION_TEXT_MAX_LENGTH);

export const isSuggestionTextField = (
  field: TAiAssistField,
): field is TSuggestionTextField => isOneOf(SUGGESTION_TEXT_FIELDS, field);
