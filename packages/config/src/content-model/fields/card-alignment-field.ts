import { rule } from '@shinefold/config/content-model/format';

import {
  CONTENT_ALIGNMENT,
  type TContentAlignment,
} from '@shinefold/config/constants';

import { alignmentField } from './alignment-fields';

type TCardAlignmentFieldOptions = {
  default: TContentAlignment;
  isRequired?: boolean;
};

export const cardAlignmentField = ({
  default: defaultValue,
  isRequired = true,
}: TCardAlignmentFieldOptions) =>
  alignmentField({
    name: 'cardAlignment',
    allow: [CONTENT_ALIGNMENT.LEFT, CONTENT_ALIGNMENT.CENTER],
    default: defaultValue,
    rules: isRequired ? [rule.required()] : [],
  });
