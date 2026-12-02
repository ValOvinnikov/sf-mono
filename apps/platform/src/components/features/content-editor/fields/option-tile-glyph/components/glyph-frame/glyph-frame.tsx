import { optionTileGlyphVariants } from '@platform/components/features/content-editor/fields/option-tile-glyph/option-tile-glyph-variants';
import {
  CONTENT_ALIGNMENT,
  type TContentAlignment,
} from '@shinefold/config/constants';
import type { IWithChildren } from '@shinefold/config/react';
import type { SVGProps } from 'react';

const WIDTH = 40;
const HEIGHT = 28;
export const FRAME_INSET = 4;
export const FRAME_WIDTH = WIDTH - FRAME_INSET * 2;
export const FRAME_HEIGHT = HEIGHT - FRAME_INSET * 2;
export const FRAME_CENTER_X = WIDTH / 2;
export const FRAME_GAP = 2;
export const TEXT_LINE_HEIGHT = 2;
export const HEADING_HEIGHT = 4;
const STROKE_INSET = 0.5;

export const glyphTone = optionTileGlyphVariants();

export const alignedRowX = (
  alignment: TContentAlignment,
  width: number,
  padding = 0,
) =>
  ({
    [CONTENT_ALIGNMENT.LEFT]: FRAME_INSET + padding,
    [CONTENT_ALIGNMENT.CENTER]: FRAME_CENTER_X - width / 2,
    [CONTENT_ALIGNMENT.RIGHT]: FRAME_INSET + FRAME_WIDTH - padding - width,
  })[alignment];

export const GlyphFrame = ({ children }: IWithChildren) => (
  <svg
    viewBox={`0 0 ${String(WIDTH)} ${String(HEIGHT)}`}
    aria-hidden={true}
    className={glyphTone.frame()}
  >
    {children}
  </svg>
);

export const FrameRect = (props: SVGProps<SVGRectElement>) => (
  <rect
    x={FRAME_INSET + STROKE_INSET}
    y={FRAME_INSET + STROKE_INSET}
    width={FRAME_WIDTH - STROKE_INSET * 2}
    height={FRAME_HEIGHT - STROKE_INSET * 2}
    className={glyphTone.outline()}
    {...props}
  />
);
