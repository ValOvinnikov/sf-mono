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

type TModuleTypeLockContext = Pick<
  TContentModelContext,
  'entitledModulePacks' | 'enabledCapabilities'
>;

export const moduleTypeLock = (
  type: string,
  { entitledModulePacks, enabledCapabilities }: TModuleTypeLockContext,
): TMaybeUndefined<TContentFieldLock> => {
  const { pack, capability } = getModuleGate(type);

  if (pack && !entitledModulePacks.includes(pack)) {
    return CONTENT_FIELD_LOCK.NOT_ON_PLAN;
  }

  return capability && !enabledCapabilities.includes(capability)
    ? CONTENT_FIELD_LOCK.FEATURE_OFF
    : undefined;
};

export const contentFieldLock = (
  field: TField,
  context: TContentModelContext,
): TMaybeUndefined<TContentFieldLock> =>
  field.kind === FIELD_KIND.NAMED
    ? moduleTypeLock(field.type, context)
    : undefined;
