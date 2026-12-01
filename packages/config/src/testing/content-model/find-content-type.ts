import type {
  TContentType,
  TFindContentType,
} from '@shinefold/config/content-model';

export const mockFindContentType =
  (types: readonly TContentType[]): TFindContentType =>
  (name) =>
    types.find((type) => type.name === name);
