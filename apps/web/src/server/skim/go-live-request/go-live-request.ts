import { z } from 'zod';

export const skimPostRequestSchema = z.object({
  tenantId: z.uuid(),
  postId: z.string().min(1),
});

export type TSkimPostRequest = z.infer<typeof skimPostRequestSchema>;

export type TSkimTenantRequest = Pick<TSkimPostRequest, 'tenantId'> &
  Partial<Pick<TSkimPostRequest, 'postId'>>;

export const goLiveRequestSchema = skimPostRequestSchema.extend({
  publishedAt: z.string().min(1),
});

export type TGoLiveRequest = z.infer<typeof goLiveRequestSchema>;
