import { CONTENT_ALIGNMENT } from '@shinefold/config/constants';

import { alignmentField } from './alignment-fields';
import { isNotVariant } from './variant-field';

type TContentPositionFieldsOptions = {
  splitValue: string;
  bannerValue: string;
  fieldset?: string;
};

export const contentPositionFields = ({
  splitValue,
  bannerValue,
  fieldset,
}: TContentPositionFieldsOptions) => [
  alignmentField({
    name: 'contentPositionSplit',
    allow: [CONTENT_ALIGNMENT.LEFT, CONTENT_ALIGNMENT.RIGHT],
    default: CONTENT_ALIGNMENT.LEFT,
    isHidden: isNotVariant(splitValue),
    fieldset,
  }),
  alignmentField({
    name: 'contentPositionBanner',
    default: CONTENT_ALIGNMENT.LEFT,
    isHidden: isNotVariant(bannerValue),
    fieldset,
  }),
];
