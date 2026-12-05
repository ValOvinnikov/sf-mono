import type { TContentValueStep } from '@platform/utils/content-field-at/content-field-at';
import { toStepsContentPath } from '@platform/utils/content-field-at/steps-content-path';
import {
  readContentValueAt,
  writeContentValueAt,
} from '@platform/utils/content-value-at/content-value-at';
import { FIELD_KIND } from '@shinefold/config/constants';
import {
  isFieldHidden,
  readObject,
  type TContentModelContext,
  type TContentValue,
  type TNamedField,
} from '@shinefold/config/content-model';
import { mapToObj } from 'remeda';

export type TSwitchSiblings = {
  document: TContentValue;
  context: TContentModelContext;
  parentSteps: readonly TContentValueStep[];
  fields: readonly TNamedField[];
};

const isSameCard = (one: TNamedField, other: TNamedField): boolean =>
  one.fieldset === other.fieldset && one.group === other.group;

const hiddenWhen = (
  { document, context, parentSteps }: TSwitchSiblings,
  switchName: string,
  isOn: boolean,
) => {
  const probe = writeContentValueAt(
    document,
    [...parentSteps, { name: switchName }],
    isOn,
  );
  const parent = readObject(
    readContentValueAt(probe, toStepsContentPath(parentSteps)),
  );

  return (field: TNamedField): boolean =>
    isFieldHidden(field, {
      document: probe,
      parent,
      value: parent[field.name],
      context,
    });
};

const dependentsOf = (
  siblings: TSwitchSiblings,
  switchField: TNamedField,
): readonly string[] => {
  const isHiddenWhenOff = hiddenWhen(siblings, switchField.name, false);
  const isHiddenWhenOn = hiddenWhen(siblings, switchField.name, true);

  return siblings.fields
    .filter(
      (field) =>
        field !== switchField &&
        isSameCard(field, switchField) &&
        isHiddenWhenOff(field) &&
        !isHiddenWhenOn(field),
    )
    .map(({ name }) => name);
};

export const switchDependents = (
  siblings: TSwitchSiblings,
): Readonly<Record<string, readonly string[]>> =>
  mapToObj(
    siblings.fields.filter(({ kind }) => kind === FIELD_KIND.BOOLEAN),
    (switchField) => [switchField.name, dependentsOf(siblings, switchField)],
  );
