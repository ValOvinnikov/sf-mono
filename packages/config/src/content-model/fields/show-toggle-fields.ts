import {
  field,
  type TFieldCondition,
} from '@shinefold/config/content-model/format';

type TShowToggleFieldOptions = {
  name: string;
  default: boolean;
  isHidden?: TFieldCondition;
};

export const showToggleField = ({
  name,
  default: defaultValue,
  isHidden,
}: TShowToggleFieldOptions) =>
  field.boolean(name, { default: defaultValue, isHidden });

export const showImagesField = () =>
  showToggleField({ name: 'showImages', default: true });
