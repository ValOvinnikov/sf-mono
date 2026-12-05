import { LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { skimPostRequestSchema } from '@web/server/skim/go-live-request/go-live-request';
import { z } from 'zod';

export const writingCheckRequestSchema = skimPostRequestSchema.extend({
  editorLanguage: z.enum(LOCALE_ISO_CODES),
});

export type TWritingCheckRequest = z.infer<typeof writingCheckRequestSchema>;
