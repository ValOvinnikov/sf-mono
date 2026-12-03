import type { TContentDocumentStatus } from '@platform/constants/content-editor';
import type { TMaybeUndefined } from '@shinefold/config/types';

export type TModuleSection = {
  key: string;
  id: string;
  title: string;
  kindName: string;
  useCount: number;
  problem: TMaybeUndefined<string>;
  status: TMaybeUndefined<TContentDocumentStatus>;
};
