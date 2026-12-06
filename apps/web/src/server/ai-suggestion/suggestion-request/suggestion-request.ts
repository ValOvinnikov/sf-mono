import { AI_ASSIST_FIELD, LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { isUndefined } from '@shinefold/utils/primitives';
import { skimPostRequestSchema } from '@web/server/skim/go-live-request/go-live-request';
import { z } from 'zod';

export const suggestionRequestSchema = skimPostRequestSchema
  .partial({ postId: true })
  .extend({
    assetId: z.string().min(1).optional(),
    language: z.enum(LOCALE_ISO_CODES),
    fields: z
      .array(z.enum(AI_ASSIST_FIELD))
      .min(1)
      .refine((fields) => new Set(fields).size === fields.length),
    imageKey: z.string().min(1).optional(),
  })
  .refine(({ postId, assetId }) => isUndefined(postId) !== isUndefined(assetId))
  .refine(
    ({ assetId, fields, imageKey }) =>
      isUndefined(assetId) ||
      (fields.length === 1 &&
        fields[0] === AI_ASSIST_FIELD.IMAGE_ALT &&
        isUndefined(imageKey)),
  );

export type TSuggestionRequest = z.infer<typeof suggestionRequestSchema>;
