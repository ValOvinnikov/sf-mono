import type { TMaybeUndefined, TSearchParam } from '@shinefold/config/types';

export const firstSearchParam = (
  param: TSearchParam,
): TMaybeUndefined<string> => (Array.isArray(param) ? param[0] : param);
