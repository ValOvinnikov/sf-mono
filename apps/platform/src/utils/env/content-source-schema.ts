import { CONTENT_SOURCE } from '@shinefold/db/constants';
import { z } from 'zod';

export const contentSourceSchema = z
  .enum(CONTENT_SOURCE)
  .default(CONTENT_SOURCE.SANITY);
