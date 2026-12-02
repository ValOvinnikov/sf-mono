import type { TMaybeUndefined } from '@shinefold/config/types';
import type { ReactNode } from 'react';
import { isIncludedIn, keys } from 'remeda';

import { OPTION_TILE_GLYPH_REGISTRY } from './option-tile-glyph-registry';
import { optionTileGlyphVariants } from './option-tile-glyph-variants';

const GLYPH_VALUES = keys(OPTION_TILE_GLYPH_REGISTRY);

export const optionTileGlyph = (value: string): TMaybeUndefined<ReactNode> => {
  if (!isIncludedIn(value, GLYPH_VALUES)) {
    return undefined;
  }

  const Glyph = OPTION_TILE_GLYPH_REGISTRY[value];

  return <Glyph aria-hidden={true} className={optionTileGlyphVariants()} />;
};
