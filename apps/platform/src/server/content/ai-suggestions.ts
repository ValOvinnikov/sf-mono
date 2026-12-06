import { AI_TEXT_FIELDS } from '@platform/constants/post-editor';
import { AI_ASSIST_FIELD } from '@shinefold/config/constants';
import { fromKeys } from 'remeda';
import { z } from 'zod';

export const aiSuggestionsSchema = z
  .object({
    ...fromKeys(AI_TEXT_FIELDS, () => z.string().min(1)),
    [AI_ASSIST_FIELD.TOPIC]: z.string().min(1).nullable(),
    [AI_ASSIST_FIELD.TAGS]: z.array(z.string().min(1)),
    [AI_ASSIST_FIELD.IMAGE_ALT]: z.string().min(1).nullable(),
  })
  .partial();

export type TAiSuggestions = z.infer<typeof aiSuggestionsSchema>;
