import { AI_ASSIST_FIELD, LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { skimPostRequestSchema } from '@web/server/skim/go-live-request/go-live-request';
import { z } from 'zod';

export const suggestionRequestSchema = skimPostRequestSchema.extend({
  language: z.enum(LOCALE_ISO_CODES),
  fields: z
    .array(z.enum(AI_ASSIST_FIELD))
    .min(1)
    .refine((fields) => new Set(fields).size === fields.length),
  imageKey: z.string().min(1).optional(),
});

export type TSuggestionRequest = z.infer<typeof suggestionRequestSchema>;
