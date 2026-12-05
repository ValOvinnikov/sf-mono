import {
  type ArticleText,
  POST_SUMMARY_MAX_BLOCKS,
  POST_SUMMARY_MAX_WORDS,
} from '@shinefold/config';
import { SUMMARY_BLOCK_STYLE } from '@web/constants/generate-skim';
import { bodyToPlainText } from '@web/server/skim/body-to-plain-text/body-to-plain-text';
import { parseClaudeOutput } from '@web/server/skim/parse-claude-output/parse-claude-output';
import type { TGeneratedSummaryBlock } from '@web/server/skim/to-summary-portable-text/to-summary-portable-text';
import { z } from 'zod';

// Anthropic's structured output takes an object at the schema root, not an array.
const summarySchema = z.object({
  blocks: z
    .array(
      z.object({
        style: z.enum(SUMMARY_BLOCK_STYLE),
        text: z.string(),
      }),
    )
    .min(1)
    .max(POST_SUMMARY_MAX_BLOCKS),
});

const buildPrompt = (plainText: string): string =>
  [
    `Summarize the following blog post in at most ${String(POST_SUMMARY_MAX_WORDS)} words,`,
    'written in the post\'s own voice — no meta-commentary like "this post explains".',
    `Return 1 to ${String(POST_SUMMARY_MAX_BLOCKS)} blocks. Write prose by default:`,
    `one or two ${SUMMARY_BLOCK_STYLE.PARAGRAPH} blocks. Use ${SUMMARY_BLOCK_STYLE.BULLET}`,
    `or ${SUMMARY_BLOCK_STYLE.NUMBER} blocks, one per item, only where the post itself`,
    'lists things or steps. Mark text only with **bold** and *italic*, sparingly.',
    '',
    '---',
    plainText,
    '---',
  ].join('\n');

export const generateTakeaways = async (
  body: ArticleText,
  apiKey: string,
): Promise<TGeneratedSummaryBlock[]> => {
  const { blocks } = await parseClaudeOutput(
    apiKey,
    buildPrompt(bodyToPlainText(body)),
    summarySchema,
  );
  return blocks;
};
