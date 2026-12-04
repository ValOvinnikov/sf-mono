import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  OWNER_ONLY_SECTION_TYPES,
  PAGE_OWNER_ONLY_ACTIONS,
  type TContentAction,
  type TOwnerOnlySection,
} from '@platform/constants/content-permissions';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import type { TPlatformViewer } from '@platform/server/auth/platform-viewer';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';
import { keys } from 'remeda';

export type TContentViewer = Pick<TPlatformViewer, 'canManage'>;

const PAGE_TYPES: readonly string[] =
  CONTENT_SECTION_EDITORS[CONTENT_SECTION.PAGES].types;

const ownerOnlySectionOf = (type: string): TMaybeUndefined<TOwnerOnlySection> =>
  keys(OWNER_ONLY_SECTION_TYPES).find((section) =>
    isOneOf(OWNER_ONLY_SECTION_TYPES[section], type),
  );

export const viewOnlySectionOf = (
  { canManage }: TContentViewer,
  type: string,
): TMaybeUndefined<TOwnerOnlySection> =>
  canManage ? undefined : ownerOnlySectionOf(type);

export const canTakeContentAction = (
  viewer: TContentViewer,
  type: string,
  action: TContentAction,
): boolean => {
  if (viewer.canManage) return true;
  if (viewOnlySectionOf(viewer, type)) return false;

  return !(
    isOneOf(PAGE_TYPES, type) && isOneOf(PAGE_OWNER_ONLY_ACTIONS, action)
  );
};
