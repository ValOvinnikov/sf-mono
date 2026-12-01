import { createEnv } from '@t3-oss/env-nextjs';
import {
  OWNER_ACCESS_SWEEP_MAX_INTERVAL_HOURS,
  OWNER_ACCESS_SWEEP_MIN_INTERVAL_HOURS,
} from '@worker/constants/owner-access';
import { z } from 'zod';

export const ownerAccessSweepEnv = createEnv({
  server: {
    // @env-optional
    OWNER_ACCESS_SWEEP_INTERVAL_HOURS: z.coerce
      .number()
      .int()
      .min(OWNER_ACCESS_SWEEP_MIN_INTERVAL_HOURS)
      .max(OWNER_ACCESS_SWEEP_MAX_INTERVAL_HOURS)
      .refine((hours) => OWNER_ACCESS_SWEEP_MAX_INTERVAL_HOURS % hours === 0)
      .optional(),
  },
  runtimeEnv: {
    OWNER_ACCESS_SWEEP_INTERVAL_HOURS:
      process.env.OWNER_ACCESS_SWEEP_INTERVAL_HOURS,
  },
  emptyStringAsUndefined: true,
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
});
