import {
  field,
  rule,
  type TContentRuleDescription,
} from '@shinefold/config/content-model/format';

import type { TCardImageShape } from '@shinefold/config/constants';

import { toOptionSubset } from './option-subset';
import { tileField } from './tile-field';

type TImageShapeFieldOptions = {
  values: readonly TCardImageShape[];
  default: TCardImageShape;
};

export const HERO_IMAGE_FIELD = 'heroImage';

export const imageAltField = () =>
  field.string('alt', { rules: [rule.required()] });

export const imageShapeField = ({
  values,
  default: defaultValue,
}: TImageShapeFieldOptions) =>
  tileField('imageShape', toOptionSubset(values), {
    default: defaultValue,
    rules: [rule.required()],
  });

export const localizedImageField = ({
  rules,
}: { rules?: readonly TContentRuleDescription[] } = {}) =>
  field.named('localizedImageWithAlt', { name: 'image', rules });
