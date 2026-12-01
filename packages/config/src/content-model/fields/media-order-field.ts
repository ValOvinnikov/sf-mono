import {
  rule,
  type TFieldCondition,
} from '@shinefold/config/content-model/format';

import { MEDIA_ORDER, type TMediaOrder } from '@shinefold/config/constants';

import { dropdownField } from './tile-field';

type TMediaOrderFieldOptions = {
  name: string;
  default: TMediaOrder;
  isHidden?: TFieldCondition;
  isRequired?: boolean;
};

export const mediaOrderField = ({
  name,
  default: defaultValue,
  isHidden,
  isRequired = false,
}: TMediaOrderFieldOptions) =>
  dropdownField(name, MEDIA_ORDER, {
    default: defaultValue,
    isHidden,
    rules: isRequired ? [rule.required()] : [],
  });
