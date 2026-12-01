import type {
  TContentRuleDescription,
  TFieldScope,
} from '@shinefold/config/content-model/format';

import { DISPLAY_MODE } from '@shinefold/config/constants';

import { tileField } from './tile-field';

const DISPLAY_MODE_FIELD = 'displayMode';

export type TDisplayModeFieldOptions = {
  rules?: readonly TContentRuleDescription[];
};

export const isCarouselMode = ({ parent }: TFieldScope): boolean =>
  parent[DISPLAY_MODE_FIELD] === DISPLAY_MODE.CAROUSEL;

export const displayModeField = ({ rules }: TDisplayModeFieldOptions = {}) =>
  tileField(DISPLAY_MODE_FIELD, DISPLAY_MODE, {
    default: DISPLAY_MODE.GRID,
    rules,
  });
