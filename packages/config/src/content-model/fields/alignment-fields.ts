import type {
  TFieldCondition,
  TContentRuleDescription,
} from '@shinefold/config/content-model/format';

import {
  CONTENT_ALIGNMENT,
  type TContentAlignment,
} from '@shinefold/config/constants';

import { toOptionSubset } from './option-subset';
import { tileField } from './tile-field';

export const LEFT_OR_CENTER_ALIGNMENTS: readonly TContentAlignment[] = [
  CONTENT_ALIGNMENT.LEFT,
  CONTENT_ALIGNMENT.CENTER,
];

type TAlignmentField = {
  name: string;
  allow?: readonly TContentAlignment[];
  default?: TContentAlignment;
  isHidden?: TFieldCondition;
  fieldset?: string;
  rules?: readonly TContentRuleDescription[];
};

export const alignmentField = ({ name, allow, ...choice }: TAlignmentField) =>
  tileField(name, allow ? toOptionSubset(allow) : CONTENT_ALIGNMENT, choice);

export type TAlignmentFieldsOptions = {
  allow?: readonly TContentAlignment[];
  default?: TContentAlignment;
  fieldset?: string;
};

export const alignmentFields = (
  { allow, default: defaultValue, fieldset }: TAlignmentFieldsOptions = {},
  extras: readonly TAlignmentField[] = [],
) => [
  alignmentField({
    name: 'contentAlignment',
    allow: allow ?? LEFT_OR_CENTER_ALIGNMENTS,
    default: defaultValue ?? CONTENT_ALIGNMENT.LEFT,
    fieldset,
  }),
  ...extras.map(alignmentField),
];
