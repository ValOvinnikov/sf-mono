import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import {
  AI_ASSIST_FIELD,
  POST_TAGS_MAX,
  type TAiAssistField,
  type TLocaleIsoCode,
} from '@shinefold/config/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { SKIM_GENERATION_DEADLINE_MS } from '@web/constants/generate-skim';
import type { TSuggestionSource } from '@web/server/ai-suggestion/read-suggestion-source/read-suggestion-source';
import { isSuggestionTextField } from '@web/server/ai-suggestion/suggestion-fields/suggestion-fields';
import { buildSuggestionPrompt } from '@web/server/ai-suggestion/write-field-suggestions/build-suggestion-prompt';
import { SKIM_GENERATION_MODEL } from '@web/server/skim/generate-takeaways/generate-takeaways';
import { fromEntries } from 'remeda';
import { z } from 'zod';

export type TFieldSuggestionOutput = Partial<Record<TAiAssistField, unknown>>;

const toTermIds = (terms: TSuggestionSource['topics']): string[] =>
  terms.map(({ id }) => id);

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
    return z.array(z.enum(tagIds)).max(POST_TAGS_MAX);
  }
  return z.string().nullable();
};

export const isFieldAskable = (
  field: TAiAssistField,
  { topics, tags, image }: TSuggestionSource,
): boolean => {
  switch (field) {
    case AI_ASSIST_FIELD.TOPIC:
      return hasArrayGotItems(topics);
    case AI_ASSIST_FIELD.TAGS:
      return hasArrayGotItems(tags);
    case AI_ASSIST_FIELD.IMAGE_ALT:
      return Boolean(image);
    default:
      return true;
  }
};

export const writeFieldSuggestions = async (
  fields: readonly TAiAssistField[],
  language: TLocaleIsoCode,
  source: TSuggestionSource,
  apiKey: string,
): Promise<TFieldSuggestionOutput> => {
  const schema = z.object(
    fromEntries(fields.map((field) => [field, toFieldSchema(field, source)])),
  );
  const prompt = buildSuggestionPrompt(fields, language, source);
  const { image } = source;

  const message = await new Anthropic({ apiKey }).messages.parse(
    {
      model: SKIM_GENERATION_MODEL,
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            ...(image
              ? [
                  {
                    type: 'image' as const,
                    source: { type: 'url' as const, url: image.url },
                  },
                ]
              : []),
            { type: 'text', text: prompt },
          ],
        },
      ],
      output_config: { format: zodOutputFormat(schema) },
    },
    { signal: AbortSignal.timeout(SKIM_GENERATION_DEADLINE_MS) },
  );

  if (!message.parsed_output) {
    throw new Error(
      'writeFieldSuggestions: Claude returned no parseable output.',
    );
  }

  return message.parsed_output;
};
