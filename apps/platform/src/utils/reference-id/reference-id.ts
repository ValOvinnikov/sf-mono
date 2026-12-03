import { readObject } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isString } from '@shinefold/utils/primitives';

export const readReferenceId = (value: unknown): TMaybeUndefined<string> => {
  const { _ref: ref } = readObject(value);

  return isString(ref) ? ref : undefined;
};
