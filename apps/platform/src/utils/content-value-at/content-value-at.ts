import type { TContentValueStep } from '@platform/utils/content-field-at/content-field-at';
import {
  readObject,
  type TContentValue,
} from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { hasLength } from '@shinefold/utils/primitives';

export const readContentValueAt = (
  document: TContentValue,
  names: readonly string[],
): unknown =>
  names.reduce<unknown>((value, name) => readObject(value)[name], document);

const withContainerType = (
  child: TContentValue,
  containerType: TMaybeUndefined<string>,
): TContentValue =>
  containerType && !child._type ? { _type: containerType, ...child } : child;

export const writeContentValueAt = (
  container: TContentValue,
  [step, ...rest]: readonly TContentValueStep[],
  value: unknown,
): TContentValue => {
  if (!step) {
    return container;
  }

  if (!hasLength(rest)) {
    return { ...container, [step.name]: value };
  }

  const child = withContainerType(
    readObject(container[step.name]),
    step.containerType,
  );

  return {
    ...container,
    [step.name]: writeContentValueAt(child, rest, value),
  };
};
