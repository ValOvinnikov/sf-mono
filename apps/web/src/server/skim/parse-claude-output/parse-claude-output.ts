import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import type { MessageParam } from '@anthropic-ai/sdk/resources/messages';
import {
  SKIM_GENERATION_DEADLINE_MS,
  SKIM_GENERATION_MAX_TOKENS,
  SKIM_GENERATION_MODEL,
} from '@web/constants/generate-skim';
import type { z } from 'zod';

export const parseClaudeOutput = async <TSchema extends z.ZodType>(
  apiKey: string,
  content: MessageParam['content'],
  schema: TSchema,
  maxTokens = SKIM_GENERATION_MAX_TOKENS,
): Promise<z.infer<TSchema>> => {
  const message = await new Anthropic({ apiKey }).messages.parse(
    {
      model: SKIM_GENERATION_MODEL,
      max_tokens: maxTokens,
      messages: [{ role: 'user', content }],
      output_config: { format: zodOutputFormat(schema) },
    },
    { signal: AbortSignal.timeout(SKIM_GENERATION_DEADLINE_MS) },
  );

  if (!message.parsed_output) {
    throw new Error('Claude returned no parseable output.');
  }

  return message.parsed_output;
};
