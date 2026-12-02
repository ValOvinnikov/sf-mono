import { AlignmentGlyph } from '@platform/components/features/content-editor/fields/option-tile-glyph/components/alignment-glyph/alignment-glyph';
import {
  CardStyleTileGlyph,
  ColumnsGlyph,
  CornersGlyph,
  DensityGlyph,
} from '@platform/components/features/content-editor/fields/option-tile-glyph/components/card-appearance-glyphs/card-appearance-glyphs';
import { DisplayModeGlyph } from '@platform/components/features/content-editor/fields/option-tile-glyph/components/display-mode-glyph/display-mode-glyph';
import { ImageShapeGlyph } from '@platform/components/features/content-editor/fields/option-tile-glyph/components/image-shape-glyph/image-shape-glyph';
import {
  CARD_IMAGE_SHAPE,
  CARD_STYLE,
  CONTENT_ALIGNMENT,
  DENSITY,
  DISPLAY_MODE,
  GRID_COLUMNS,
  RADIUS_SCALE,
} from '@shinefold/config/constants';
import type { ReactNode } from 'react';
import { mapValues } from 'remeda';

export const OPTION_TILE_GLYPH_REGISTRY = {
  ...mapValues(CONTENT_ALIGNMENT, (value) => <AlignmentGlyph value={value} />),
  ...mapValues(DISPLAY_MODE, (value) => <DisplayModeGlyph value={value} />),
  ...mapValues(CARD_IMAGE_SHAPE, (value) => <ImageShapeGlyph value={value} />),
  ...mapValues(CARD_STYLE, (value) => <CardStyleTileGlyph value={value} />),
  ...mapValues(RADIUS_SCALE, (value) => <CornersGlyph value={value} />),
  ...mapValues(DENSITY, (value) => <DensityGlyph value={value} />),
  ...mapValues(GRID_COLUMNS, (value) => <ColumnsGlyph value={value} />),
} satisfies Record<string, ReactNode>;
