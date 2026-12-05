import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import type { TModuleType } from '@shinefold/config';
import type { TMaybeUndefined } from '@shinefold/config/types';

export type TModuleSection = {
  key: string;
  id: string;
  title: string;
  kindName: string;
  moduleType: TMaybeUndefined<TModuleType>;
  useCount: number;
  problem: TMaybeUndefined<string>;
  status: TMaybeUndefined<TContentDocumentStatus>;
};
