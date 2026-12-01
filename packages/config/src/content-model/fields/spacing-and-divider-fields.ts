import {
  field,
  type TFieldCondition,
} from '@shinefold/config/content-model/format';

import { SPACING_SCALE } from '@shinefold/config/constants';

import { dropdownField } from './tile-field';

type TSpacingAndDividerFieldsOptions = { dividerHidden?: TFieldCondition };

export const spacingAndDividerFields = ({
  dividerHidden,
}: TSpacingAndDividerFieldsOptions = {}) => [
  dropdownField('spacingTop', SPACING_SCALE),
  dropdownField('spacingBottom', SPACING_SCALE),
  field.boolean('dividerTop', { isHidden: dividerHidden }),
  field.boolean('dividerBottom', { isHidden: dividerHidden }),
];
