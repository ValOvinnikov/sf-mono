import type {
  TFieldCondition,
  TFieldset,
} from '@shinefold/config/content-model/format';

import {
  CARD_STYLE,
  DENSITY,
  GRID_COLUMNS,
  RADIUS_SCALE,
} from '@shinefold/config/constants';

import { tileField } from './tile-field';

export const CARDS_FIELDSET = {
  name: 'cards',
  isCollapsed: false,
} as const satisfies TFieldset;

export const cardFields = (
  hasColumns: boolean,
  columnsHidden?: TFieldCondition,
) => [
  tileField('cardStyle', CARD_STYLE),
  tileField('radiusScale', RADIUS_SCALE),
  tileField('density', DENSITY),
  ...(hasColumns
    ? [tileField('columns', GRID_COLUMNS, { isHidden: columnsHidden })]
    : []),
];

export const cardsFieldsetFields = (
  hasColumns: boolean,
  columnsHidden?: TFieldCondition,
) =>
  cardFields(hasColumns, columnsHidden).map((cardField) => ({
    ...cardField,
    fieldset: CARDS_FIELDSET.name,
  }));
