import {
  field,
  type TFieldCondition,
} from '@shinefold/config/content-model/format';

export const eyebrowField = ({
  isHidden,
}: { isHidden?: TFieldCondition } = {}) =>
  field.localized('eyebrow', field.string(), { isHidden });
