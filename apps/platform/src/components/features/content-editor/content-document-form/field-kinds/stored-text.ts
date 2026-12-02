import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isString } from '@shinefold/utils/primitives';

export const readText = (value: unknown): string =>
  isString(value) ? value : '';

export const toStoredText = (text: string): TMaybeUndefined<string> =>
  hasLength(text) ? text : undefined;
