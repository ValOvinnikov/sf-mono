import {
  getMemberSegment,
  readMembers,
  readObject,
  type TRuleCheck,
} from '@shinefold/config/content-model/format';
import { isString } from '@shinefold/utils/primitives';

import {
  getModulePack,
  isModuleTypeEntitled,
} from '@shinefold/config/constants';

export const checkModulesEntitled: TRuleCheck = ({
  value,
  context: { entitledModulePacks },
}) =>
  readMembers(value).flatMap((module, index) => {
    const { _type: type } = readObject(module);
    const modulePack = isString(type) ? getModulePack(type) : null;

    return isString(type) &&
      modulePack &&
      !isModuleTypeEntitled(type, entitledModulePacks)
      ? [{ path: [getMemberSegment(module, index)], params: { modulePack } }]
      : [];
  });
