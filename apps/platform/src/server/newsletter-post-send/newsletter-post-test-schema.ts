import { studioProjectSchema } from '@platform/server/newsletter-post-send/studio-route-request';
import {
  TEXT_INPUT_MAX_LENGTH,
  summaryBlockSchema,
} from '@platform/utils/post-summary-schema/post-summary-schema';
import { LOCALE_ISO_CODES } from '@shinefold/config';
import { z } from 'zod';

const TAKEAWAY_BLOCKS_MAX = 20;

export const newsletterPostTestFieldsSchema = z.object({
  title: z.string().trim().min(1).max(TEXT_INPUT_MAX_LENGTH),
  excerpt: z.string().trim().max(TEXT_INPUT_MAX_LENGTH),
  takeaways: z.array(summaryBlockSchema).max(TAKEAWAY_BLOCKS_MAX).default([]),
  coverImageUrl: z.url({ protocol: /^https$/ }).optional(),
  slug: z.string().trim().min(1).max(TEXT_INPUT_MAX_LENGTH),
  locale: z.enum(LOCALE_ISO_CODES),
});

export const newsletterPostTestSendSchema = studioProjectSchema.extend(
  newsletterPostTestFieldsSchema.shape,
);

export type TNewsletterPostTestFields = z.output<
  typeof newsletterPostTestFieldsSchema
>;
