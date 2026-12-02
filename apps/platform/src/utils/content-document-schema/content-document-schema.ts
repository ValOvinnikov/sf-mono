import type { TContentDocument } from '@shinefold/config/types';
import { z } from 'zod';

export const contentDocumentSchema = z.looseObject({
  _id: z.string(),
  _type: z.string(),
  language: z
    .string()
    .nullish()
    .transform((language) => language ?? undefined),
}) satisfies z.ZodType<TContentDocument>;
