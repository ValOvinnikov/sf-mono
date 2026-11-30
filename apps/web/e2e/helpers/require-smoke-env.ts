import type { TValueOf } from '@shinefold/config/utils';
import type { SMOKE_ENV } from '@web/constants/smoke-env';

export const requireSmokeEnv = (name: TValueOf<typeof SMOKE_ENV>): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(
      `${name} is unset: see "The web flow specs" in docs/context/ci-automation.md.`,
    );
  }

  return value;
};
