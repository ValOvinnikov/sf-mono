import type { TMaybeUndefined } from '@shinefold/config/types';
import type { ReactNode } from 'react';
import { isIncludedIn, keys } from 'remeda';

import { OPTION_TILE_GLYPH_REGISTRY } from './option-tile-glyph-registry';

const GLYPH_VALUES = keys(OPTION_TILE_GLYPH_REGISTRY);

export const optionTileGlyph = (value: string): TMaybeUndefined<ReactNode> =>
  isIncludedIn(value, GLYPH_VALUES)
    ? OPTION_TILE_GLYPH_REGISTRY[value]
    : undefined;
