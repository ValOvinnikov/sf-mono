import { hasLength } from '@shinefold/utils/primitives';

export const runEveryStep = async (steps: readonly (() => Promise<void>)[]) => {
  const failures: unknown[] = [];
  for (const step of steps) {
    await step().catch((error: unknown) => failures.push(error));
  }
  if (hasLength(failures)) throw new AggregateError(failures);
};
