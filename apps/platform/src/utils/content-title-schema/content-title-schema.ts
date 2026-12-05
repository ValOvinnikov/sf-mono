import { z } from 'zod';

const CONTENT_TITLE_MAX_LENGTH = 200;

export const contentTitleSchema = z
  .string()
  .trim()
  .min(1)
  .transform((title) => title.slice(0, CONTENT_TITLE_MAX_LENGTH));
