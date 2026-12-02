import type { TFieldKindProps } from '@platform/components/features/content-editor/content-document-form/field-kinds/field-kind-props';
import { FIELD_KIND } from '@shinefold/config/constants';
import type { TMaybeNull } from '@shinefold/config/types';
import { isString, toOptions } from '@shinefold/utils/primitives';

export const toChoiceOptions = (
  { field, copy }: Pick<TFieldKindProps, 'field' | 'copy'>,
  optionName: (value: string) => string = copy.optionName,
) =>
  field.kind === FIELD_KIND.STRING && field.options
    ? toOptions(field.options, optionName)
    : [];

export const readChoice = (value: unknown): TMaybeNull<string> =>
  isString(value) ? value : null;
