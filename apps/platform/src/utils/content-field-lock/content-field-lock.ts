import {
  CONTENT_FIELD_LOCK,
  type TContentFieldLock,
} from '@platform/constants/content-editor';
import { FIELD_KIND } from '@shinefold/config/constants';
import {
  getModuleGate,
  type TContentModelContext,
  type TField,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

export const contentFieldLock = (
  field: TField,
  { entitledModulePacks, enabledCapabilities }: TContentModelContext,
): TMaybeUndefined<TContentFieldLock> => {
  if (field.kind !== FIELD_KIND.NAMED) {
    return undefined;
  }

  const { pack, capability } = getModuleGate(field.type);

  if (pack && !entitledModulePacks.includes(pack)) {
    return CONTENT_FIELD_LOCK.NOT_ON_PLAN;
  }

  return capability && !enabledCapabilities.includes(capability)
    ? CONTENT_FIELD_LOCK.FEATURE_OFF
    : undefined;
};
