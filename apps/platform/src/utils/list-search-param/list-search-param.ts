import type { TMaybeUndefined, TSearchParam } from '@shinefold/config/types';
import { z } from 'zod';

export const MAX_LIST_SEARCH_LENGTH = 100;

const searchSchema = z
  .string()
  .trim()
  .transform((search) => search.slice(0, MAX_LIST_SEARCH_LENGTH))
  .catch('');

export const firstSearchParam = (
  param: TSearchParam,
): TMaybeUndefined<string> => (Array.isArray(param) ? param[0] : param);

export const parseListSearch = (param: TSearchParam): string =>
  searchSchema.parse(firstSearchParam(param));
