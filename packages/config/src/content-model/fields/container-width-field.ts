import type { TFieldCondition } from '@shinefold/config/content-model/format';

import {
  CONTAINER_WIDTH,
  type TContainerWidth,
} from '@shinefold/config/constants';

import { toOptionSubset } from './option-subset';
import { dropdownField } from './tile-field';

type TContainerWidthFieldOptions = {
  values?: readonly TContainerWidth[];
  isHidden?: TFieldCondition;
};

export const containerWidthField = ({
  values,
  isHidden,
}: TContainerWidthFieldOptions = {}) =>
  dropdownField(
    'containerWidth',
    values ? toOptionSubset(values) : CONTAINER_WIDTH,
    { isHidden },
  );
