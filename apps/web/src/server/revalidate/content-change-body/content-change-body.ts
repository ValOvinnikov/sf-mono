import { SANITY_WEBHOOK_OPERATION } from '@shinefold/config/constants';
import { z } from 'zod';

const publishedCopySchema = z.looseObject({
  _id: z.string().min(1),
  _type: z.string().min(1),
  slug: z.looseObject({ current: z.string().nullish() }).nullish(),
  source: z.string().nullish(),
  language: z.string().nullish(),
  isPrefix: z.boolean().nullish(),
});

export const contentChangeBodySchema = z.object({
  tenantId: z.uuid(),
  operation: z.enum(SANITY_WEBHOOK_OPERATION),
  before: publishedCopySchema.nullable(),
  after: publishedCopySchema.nullable(),
});

export type TPublishedCopy = z.infer<typeof publishedCopySchema>;
