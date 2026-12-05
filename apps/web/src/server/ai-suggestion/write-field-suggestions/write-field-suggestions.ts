import {
  AI_ASSIST_FIELD,
  type TAiAssistField,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import type { TSuggestionSource } from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source';
import { toTermIds } from '@web/server/ai-suggestion/read-suggestion-source/suggestion-term';
import {
  isSuggestionTextField,
  type TSuggestionChoiceField,
} from '@web/server/ai-suggestion/suggestion-fields/suggestion-fields';
import { buildSuggestionPrompt } from '@web/server/ai-suggestion/write-field-suggestions/build-suggestion-prompt';
import { parseClaudeOutput } from '@web/server/skim/parse-claude-output/parse-claude-output';
import { fromEntries } from 'remeda';
import { z } from 'zod';

export type TFieldSuggestionOutput = Partial<Record<TAiAssistField, unknown>>;

const toFieldSchema = (
  field: TAiAssistField,
  { topics, tags }: TSuggestionSource,
): z.ZodType => {
  if (isSuggestionTextField(field)) return z.string();
  const topicIds = toTermIds(topics);
  const tagIds = toTermIds(tags);
  if (field === AI_ASSIST_FIELD.TOPIC && hasArrayGotItems(topicIds)) {
    return z.enum(topicIds).nullable();
  }
  if (field === AI_ASSIST_FIELD.TAGS && hasArrayGotItems(tagIds)) {
    return z.array(z.enum(tagIds));
  }
  return z.string().nullable();
};

const IS_CHOICE_ASKABLE: Record<
  TSuggestionChoiceField,
  (source: TSuggestionSource) => boolean
> = {
  [AI_ASSIST_FIELD.TOPIC]: ({ topics }) => hasArrayGotItems(topics),
  [AI_ASSIST_FIELD.TAGS]: ({ tags }) => hasArrayGotItems(tags),
  [AI_ASSIST_FIELD.IMAGE_ALT]: ({ image }) => Boolean(image),
};

export const isFieldAskable = (
  field: TAiAssistField,
  source: TSuggestionSource,
): boolean => isSuggestionTextField(field) || IS_CHOICE_ASKABLE[field](source);

export const writeFieldSuggestions = async (
  fields: readonly TAiAssistField[],
  language: TLocaleIsoCode,
  source: TSuggestionSource,
  apiKey: string,
): Promise<TFieldSuggestionOutput> => {
  const { image } = source;
  const schema = z.object(
    fromEntries(fields.map((field) => [field, toFieldSchema(field, source)])),
  );

  return parseClaudeOutput(
    apiKey,
    [
      ...(image
        ? [
            {
              type: 'image' as const,
              source: { type: 'url' as const, url: image.url },
            },
          ]
        : []),
      { type: 'text', text: buildSuggestionPrompt(fields, language, source) },
    ],
    schema,
  );
};
