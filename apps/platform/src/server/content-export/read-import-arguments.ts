import { parseArgs } from 'node:util';

import { TYPESCRIPT_TYPE } from '@shinefold/config/constants';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { z } from 'zod';

const importArgumentsSchema = z
  .object({
    'tenant-id': z.uuid(),
    file: z.string().min(1),
    'user-id': z.string().min(1).optional(),
    'dry-run': z.boolean(),
  })
  .refine((parsed) => parsed['dry-run'] || parsed['user-id']);

export type TImportArguments = {
  tenantId: string;
  file: string;
  userId: TMaybeUndefined<string>;
  isDryRun: boolean;
};

export const readImportArguments = (
  args: string[],
): TMaybeUndefined<TImportArguments> => {
  const { values } = parseArgs({
    args,
    options: {
      'tenant-id': { type: TYPESCRIPT_TYPE.STRING },
      file: { type: TYPESCRIPT_TYPE.STRING },
      'user-id': { type: TYPESCRIPT_TYPE.STRING },
      'dry-run': { type: TYPESCRIPT_TYPE.BOOLEAN, default: false },
    },
    strict: false,
  });
  const parsed = importArgumentsSchema.safeParse(values);
  if (!parsed.success) return undefined;

  const { data } = parsed;
  return {
    tenantId: data['tenant-id'],
    file: data.file,
    userId: data['user-id'],
    isDryRun: data['dry-run'],
  };
};
