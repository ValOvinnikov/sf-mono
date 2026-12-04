import type { TMaybeUndefined, TNullable } from '@shinefold/config/types';
import { z } from 'zod';

const mediaUploadPayloadSchema = z.object({
  tenantId: z.string().min(1),
  sizeBytes: z.number().int().positive(),
  replacedAssetId: z.string().min(1).optional(),
});

export type TMediaUploadPayload = z.infer<typeof mediaUploadPayloadSchema>;

export const serializeMediaUploadPayload = (
  payload: TMediaUploadPayload,
): string => JSON.stringify(payload);

export const parseMediaUploadPayload = (
  raw: TNullable<string>,
): TMaybeUndefined<TMediaUploadPayload> => {
  if (!raw) return undefined;
  try {
    return mediaUploadPayloadSchema.parse(JSON.parse(raw));
  } catch {
    return undefined;
  }
};
