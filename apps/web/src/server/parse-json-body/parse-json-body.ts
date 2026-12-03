import type { TMaybeUndefined } from '@shinefold/config';
import type { z } from 'zod';

export const parseJsonBody = async <TBody>(
  request: Request,
  schema: z.ZodType<TBody>,
): Promise<TMaybeUndefined<TBody>> => {
  try {
    const parsed = schema.safeParse(await request.json());
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
};
