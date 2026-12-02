import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
import { contentFieldCopyKey } from '@platform/utils/content-model-copy/content-model-copy';
import type { TNamedField } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';

export type TContentValueStep = { name: string; containerType?: string };

export type TContentFieldAt = {
  field: TNamedField;
  copyKey: string;
  steps: readonly TContentValueStep[];
};

type TWalk = {
  fields: readonly TNamedField[];
  copyKey: string;
  steps: readonly TContentValueStep[];
};

export const contentFieldAt = (
  root: { name: string; fields: readonly TNamedField[] },
  path: readonly string[],
): TMaybeUndefined<TContentFieldAt> => {
  let walk: TWalk = { fields: root.fields, copyKey: root.name, steps: [] };

  for (const [index, name] of path.entries()) {
    const field = walk.fields.find((candidate) => candidate.name === name);

    if (!field) {
      return undefined;
    }

    const copyKey = contentFieldCopyKey(walk.copyKey, name);
    const group = getGroupFields(field);
    const steps = [...walk.steps, { name, containerType: group?.typeName }];

    if (index === path.length - 1) {
      return { field, copyKey, steps };
    }

    if (!group) {
      return undefined;
    }

    walk = { fields: group.fields, copyKey: group.typeName ?? copyKey, steps };
  }

  return undefined;
};
