import { AI_TEXT_FIELDS } from '@platform/constants/post-editor';
import type { TAiSuggestions } from '@platform/server/content/ai-suggestions';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { unique } from 'remeda';

import type { useAiTermFields } from './use-ai-term-fields';
import type { useAiTextFields } from './use-ai-text-fields';

const { TOPIC, TAGS } = AI_ASSIST_FIELD;

type TAiFieldsNow = {
  textFields: ReturnType<typeof useAiTextFields>;
  terms: ReturnType<typeof useAiTermFields>;
};

export const applyAiSuggestions = (
  { textFields, terms }: TAiFieldsNow,
  suggestions: TAiSuggestions,
) => {
  const filled = AI_TEXT_FIELDS.filter((field) => suggestions[field]);
  filled.forEach((field) =>
    textFields.fields[field]?.setText(suggestions[field]),
  );
  const { [TOPIC]: topicId, [TAGS]: tagIds } = suggestions;
  if (topicId) terms.topic?.choose(topicId);
  if (tagIds) terms.setSuggestedTagIds(tagIds);
  textFields.setMarked(
    unique([...textFields.marked, ...filled, ...(topicId ? [TOPIC] : [])]),
  );
};
