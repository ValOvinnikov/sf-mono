import { RICH_TEXT_LIST, RICH_TEXT_STYLE } from '@shinefold/config/constants';
import type { TPostSummary } from '@shinefold/config/types';
import { z } from 'zod';

export const TEXT_INPUT_MAX_LENGTH = 2_000;
const KEY_MAX_LENGTH = 64;
const SPANS_PER_BLOCK_MAX = 50;

const summarySpanSchema = z.object({
  _type: z.literal('span'),
  _key: z.string().max(KEY_MAX_LENGTH),
  text: z.string().max(TEXT_INPUT_MAX_LENGTH).optional(),
  marks: z
    .array(z.string().max(KEY_MAX_LENGTH))
    .max(SPANS_PER_BLOCK_MAX)
    .optional(),
});

export const summaryBlockSchema = z.object({
  _type: z.literal('block'),
  _key: z.string().max(KEY_MAX_LENGTH),
  style: z.literal(RICH_TEXT_STYLE.NORMAL).optional(),
  listItem: z.enum([RICH_TEXT_LIST.BULLET, RICH_TEXT_LIST.NUMBER]).optional(),
  level: z.number().int().positive().optional(),
  // Sanity stores an edited block's empty mark definitions as `[]`; the summary type spells them `null`.
  markDefs: z
    .union([z.null(), z.array(z.never()).length(0)])
    .optional()
    .transform(() => undefined),
  children: z.array(summarySpanSchema).max(SPANS_PER_BLOCK_MAX).optional(),
});

export const postSummarySchema = z.array(
  summaryBlockSchema,
) satisfies z.ZodType<TPostSummary>;

export const storedPostTakeawaysSchema = z.object({
  summary: postSummarySchema.optional(),
  generatedAt: z.string().optional(),
  model: z.string().optional(),
});
