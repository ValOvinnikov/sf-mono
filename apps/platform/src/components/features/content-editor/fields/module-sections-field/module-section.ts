import type { TMaybeUndefined } from '@shinefold/config/types';

export type TModuleSection = {
  key: string;
  title: string;
  kindName: string;
  useCount: number;
  problem: TMaybeUndefined<string>;
};
