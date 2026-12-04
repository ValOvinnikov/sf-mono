import {
  MODULE_KIND,
  MODULE_PACK_BY_TYPE,
  type TContentModuleKind,
  type TModuleType,
} from '@shinefold/config/constants';
import { contentTypes } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { isDefined, keys, values } from 'remeda';

const MODULE_TYPES = keys(MODULE_PACK_BY_TYPE);

export type TModuleKindGroup = {
  kind: TContentModuleKind;
  types: TModuleType[];
};

export const findModuleType = (type: string): TMaybeUndefined<TModuleType> =>
  MODULE_TYPES.find((moduleType) => moduleType === type);

export const groupModuleTypesByKind = (
  acceptedTypes: readonly string[],
): TModuleKindGroup[] =>
  values(MODULE_KIND).flatMap((kind) => {
    const types = contentTypes
      .filter(
        (type) =>
          'moduleKind' in type &&
          type.moduleKind === kind &&
          acceptedTypes.includes(type.name),
      )
      .map(({ name }) => findModuleType(name))
      .filter(isDefined);

    return hasArrayGotItems(types) ? [{ kind, types }] : [];
  });
