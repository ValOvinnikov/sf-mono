import {
  FRAME_CENTER_X,
  FRAME_GAP,
  FRAME_HEIGHT,
  FRAME_INSET,
  FRAME_WIDTH,
  GlyphFrame,
  glyphTone,
} from '@platform/components/features/content-editor/fields/option-tile-glyph/components/glyph-frame/glyph-frame';
import { DISPLAY_MODE, type TDisplayMode } from '@shinefold/config/constants';
import type { ReactNode } from 'react';

const GRID_CELL_WIDTH = (FRAME_WIDTH - FRAME_GAP) / 2;
const GRID_CELL_HEIGHT = (FRAME_HEIGHT - FRAME_GAP) / 2;
const SLIDE_WIDTH = 13;
const SLIDE_HEIGHT = 14;
const SLIDE_TO_DOTS = 5;
const DOT_Y = FRAME_INSET + SLIDE_HEIGHT + SLIDE_TO_DOTS;
const DOT_SPACING = 4;
const DOT_RADIUS = 1;
const PAIR = [0, 1];
const TRIO = [0, 1, 2];

const MODE_GLYPH = {
  [DISPLAY_MODE.GRID]: PAIR.flatMap((row) =>
    PAIR.map((column) => (
      <rect
        key={`${String(row)}-${String(column)}`}
        x={FRAME_INSET + column * (GRID_CELL_WIDTH + FRAME_GAP)}
        y={FRAME_INSET + row * (GRID_CELL_HEIGHT + FRAME_GAP)}
        width={GRID_CELL_WIDTH}
        height={GRID_CELL_HEIGHT}
        rx={1}
        className={glyphTone.block()}
      />
    )),
  ),
  [DISPLAY_MODE.CAROUSEL]: (
    <>
      {TRIO.map((slide) => (
        <rect
          key={slide}
          x={FRAME_INSET + slide * (SLIDE_WIDTH + FRAME_GAP)}
          y={FRAME_INSET}
          width={SLIDE_WIDTH}
          height={SLIDE_HEIGHT}
          rx={1}
          className={glyphTone.block()}
        />
      ))}
      {TRIO.map((dot) => (
        <circle
          key={dot}
          cx={FRAME_CENTER_X + (dot - 1) * DOT_SPACING}
          cy={DOT_Y}
          r={DOT_RADIUS}
          className={dot === 0 ? glyphTone.accent() : glyphTone.light()}
        />
      ))}
    </>
  ),
} satisfies Record<TDisplayMode, ReactNode>;

export const DisplayModeGlyph = ({ value }: { value: TDisplayMode }) => (
  <GlyphFrame>{MODE_GLYPH[value]}</GlyphFrame>
);
