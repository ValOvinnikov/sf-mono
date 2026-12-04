import { MODULE_TYPES } from '@platform/constants/content-section-editors';
import {
  MODULE_KIND,
  type TContentModuleKind,
  type TModuleType,
} from '@shinefold/config/constants';
import { contentTypes } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { isDefined, values } from 'remeda';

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
