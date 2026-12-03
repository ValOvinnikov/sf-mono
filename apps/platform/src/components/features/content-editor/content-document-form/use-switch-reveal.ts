import { contentFieldAt } from '@platform/utils/content-field-at/content-field-at';
import { getGroupFields } from '@platform/utils/content-field-kind/content-field-kind';
import {
  switchDependents,
  type TSwitchSiblings,
} from '@platform/utils/switch-dependents/switch-dependents';
import {
  findContentType,
  type TContentPath,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength, isString } from '@shinefold/utils/primitives';
import { values } from 'remeda';

import { useContentDocumentForm } from './content-document-form-provider';

export type TSwitchReveal = {
  dependents: readonly string[];
  isRevealedBySwitch: boolean;
};

const NO_REVEAL: TSwitchReveal = { dependents: [], isRevealedBySwitch: false };

const useSwitchSiblings = (
  parentPath: TContentPath,
): TMaybeUndefined<TSwitchSiblings> => {
  const { document, context } = useContentDocumentForm();
  const type = findContentType(document._type);

  if (!type || !('fields' in type)) {
    return undefined;
  }

  if (!hasLength(parentPath)) {
    return { document, context, parentSteps: [], fields: type.fields };
  }

  const parent = contentFieldAt(type, parentPath, document);
  const fields = parent && getGroupFields(parent.field)?.fields;

  return parent && fields
    ? { document, context, parentSteps: parent.steps, fields }
    : undefined;
};

export const useSwitchReveal = (path: TContentPath): TSwitchReveal => {
  const siblings = useSwitchSiblings(path.slice(0, -1));
  const name = path.at(-1);

  if (!siblings || !isString(name)) {
    return NO_REVEAL;
  }

  const dependentsBySwitch = switchDependents(siblings);

  return {
    dependents: dependentsBySwitch[name] ?? [],
    isRevealedBySwitch: values(dependentsBySwitch).some((dependents) =>
      dependents.includes(name),
    ),
  };
};
