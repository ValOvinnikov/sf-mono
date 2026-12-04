import {
  CONTENT_SECTION,
  OWNER_ONLY_SECTION_TYPES,
} from '@platform/constants/content-editor';
import {
  PAGE_OWNER_ONLY_ACTIONS,
  type TContentAction,
} from '@platform/constants/content-permissions';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import type { TPlatformViewer } from '@platform/server/auth/platform-viewer';
import { isOneOf } from '@shinefold/utils/primitives';
import { flatMap, values } from 'remeda';

const OWNER_ONLY_TYPES: readonly string[] = flatMap(
  values(OWNER_ONLY_SECTION_TYPES),
  (types) => types,
);

const PAGE_TYPES: readonly string[] =
  CONTENT_SECTION_EDITORS[CONTENT_SECTION.PAGES].types;

export const canTakeContentAction = (
  { canManage }: Pick<TPlatformViewer, 'canManage'>,
  type: string,
  action: TContentAction,
): boolean => {
  if (canManage) return true;
  if (isOneOf(OWNER_ONLY_TYPES, type)) return false;

  return !(
    isOneOf(PAGE_TYPES, type) && isOneOf(PAGE_OWNER_ONLY_ACTIONS, action)
  );
};
