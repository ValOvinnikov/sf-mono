import { z } from 'zod';

export const mediaAssetIdSchema = z.string().min(1);
