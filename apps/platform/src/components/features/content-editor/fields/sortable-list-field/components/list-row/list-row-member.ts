import type { TListMember } from '@platform/components/features/content-editor/fields/sortable-list-field/use-list-members';
import type { TRegisteredIconName } from '@platform/components/shared/icon';
import type { ReactNode } from 'react';

export type TListRowMember = Pick<
  TListMember,
  'key' | 'title' | 'detail' | 'badge' | 'problem'
> & {
  status?: ReactNode;
  isProblemWarning?: boolean;
  detailIcon?: TRegisteredIconName;
  glyph?: ReactNode;
};
