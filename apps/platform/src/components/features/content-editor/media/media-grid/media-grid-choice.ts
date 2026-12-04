import type { TMediaListQuery } from '@platform/utils/media-list-query/media-list-query';
import type { TMaybeUndefined } from '@shinefold/config/types';

export type TMediaGridChoice = {
  label: string;
  pickedId: TMaybeUndefined<string>;
  isPending: boolean;
  onQuery: (changes: Partial<TMediaListQuery>) => void;
  onPick: (id: string) => void;
  onChoose: (id: string) => void;
};

export type TMediaGridMode =
  | { basePath: string; choice?: never }
  | { choice: TMediaGridChoice; basePath?: never };
