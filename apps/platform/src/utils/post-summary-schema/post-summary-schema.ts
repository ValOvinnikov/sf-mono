import {
  RICH_TEXT_DECORATOR,
  RICH_TEXT_LIST,
  RICH_TEXT_STYLE,
} from '@shinefold/config/constants';
import type { TPostSummary } from '@shinefold/config/types';
import { z } from 'zod';

const summarySpanSchema = z.object({
  _type: z.literal('span'),
  _key: z.string(),
  text: z.string().optional(),
  marks: z
    .array(z.enum([RICH_TEXT_DECORATOR.STRONG, RICH_TEXT_DECORATOR.EM]))
    .optional(),
});

const summaryBlockSchema = z.object({
  _type: z.literal('block'),
  _key: z.string(),
  style: z.literal(RICH_TEXT_STYLE.NORMAL).optional(),
  listItem: z.enum([RICH_TEXT_LIST.BULLET, RICH_TEXT_LIST.NUMBER]).optional(),
  level: z.number().int().positive().optional(),
  children: z.array(summarySpanSchema).optional(),
});

export const postSummarySchema = z.array(
  summaryBlockSchema,
) satisfies z.ZodType<TPostSummary>;

export const storedPostTakeawaysSchema = z.object({
  summary: postSummarySchema.optional(),
  generatedAt: z.string().optional(),
  model: z.string().optional(),
});
