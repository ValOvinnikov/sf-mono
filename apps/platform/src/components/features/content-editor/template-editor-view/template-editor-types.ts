import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import type { TMaybeUndefined } from '@shinefold/config/types';

export type TTemplatePage = TSharedChangePage & {
  href: TMaybeUndefined<string>;
};
