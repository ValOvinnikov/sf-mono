import {
  FRAME_CENTER_X,
  FRAME_INSET,
  FRAME_WIDTH,
  GlyphFrame,
  TEXT_LINE_HEIGHT,
  glyphTone,
} from '@platform/components/features/content-editor/fields/option-tile-glyph/components/glyph-frame/glyph-frame';
import {
  CARD_IMAGE_SHAPE,
  type TCardImageShape,
} from '@shinefold/config/constants';
import type { ReactNode } from 'react';

const IMAGE_SIZE = 12;
const ICON_SIZE = 6;
const CAPTION_WIDTH = 20;
const IMAGE_TO_CAPTION = 4;
const CAPTION_Y = FRAME_INSET + IMAGE_SIZE + IMAGE_TO_CAPTION;

const SHAPE_GLYPH = {
  [CARD_IMAGE_SHAPE.WIDE]: (
    <rect
      x={FRAME_INSET}
      y={FRAME_INSET}
      width={FRAME_WIDTH}
      height={IMAGE_SIZE}
      rx={1}
      className={glyphTone.block()}
    />
  ),
  [CARD_IMAGE_SHAPE.SQUARE]: (
    <rect
      x={FRAME_CENTER_X - IMAGE_SIZE / 2}
      y={FRAME_INSET}
      width={IMAGE_SIZE}
      height={IMAGE_SIZE}
      rx={1}
      className={glyphTone.block()}
    />
  ),
  [CARD_IMAGE_SHAPE.CIRCLE]: (
    <circle
      cx={FRAME_CENTER_X}
      cy={FRAME_INSET + IMAGE_SIZE / 2}
      r={IMAGE_SIZE / 2}
      className={glyphTone.block()}
    />
  ),
  [CARD_IMAGE_SHAPE.ICON]: (
    <rect
      x={FRAME_CENTER_X - ICON_SIZE / 2}
      y={FRAME_INSET + (IMAGE_SIZE - ICON_SIZE) / 2}
      width={ICON_SIZE}
      height={ICON_SIZE}
      rx={1}
      className={glyphTone.accent()}
    />
  ),
} satisfies Record<TCardImageShape, ReactNode>;

export const ImageShapeGlyph = ({ value }: { value: TCardImageShape }) => (
  <GlyphFrame>
    {SHAPE_GLYPH[value]}
    <rect
      x={FRAME_CENTER_X - CAPTION_WIDTH / 2}
      y={CAPTION_Y}
      width={CAPTION_WIDTH}
      height={TEXT_LINE_HEIGHT}
      rx={1}
      className={glyphTone.strong()}
    />
  </GlyphFrame>
);
