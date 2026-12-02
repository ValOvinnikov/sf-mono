import {
  FRAME_GAP,
  FRAME_HEIGHT,
  FRAME_INSET,
  FRAME_WIDTH,
  FrameRect,
  GlyphFrame,
  TEXT_LINE_HEIGHT,
  glyphTone,
} from '@platform/components/features/content-editor/fields/option-tile-glyph/components/glyph-frame/glyph-frame';
import {
  CARD_STYLE,
  DENSITY,
  GRID_COLUMNS,
  RADIUS_SCALE,
  type TCardStyle,
  type TDensity,
  type TGridColumns,
  type TRadiusScale,
} from '@shinefold/config/constants';
import type { ReactNode } from 'react';

const ACCENT_BAR_WIDTH = 3;
const RAISED_OFFSET = { x: 2, y: 3 };
const DENSITY_ROWS = [0, 1, 2];

const CORNER_RADIUS: Record<TRadiusScale, number> = {
  [RADIUS_SCALE.NONE]: 0,
  [RADIUS_SCALE.SM]: 2,
  [RADIUS_SCALE.MD]: 4,
  [RADIUS_SCALE.LG]: 7,
  [RADIUS_SCALE.XL]: 10,
};

const DENSITY_GAP: Record<TDensity, number> = {
  [DENSITY.DEFAULT]: 6,
  [DENSITY.COMPACT]: 3,
};

const COLUMN_COUNT: Record<TGridColumns, number> = {
  [GRID_COLUMNS.TWO]: 2,
  [GRID_COLUMNS.THREE]: 3,
  [GRID_COLUMNS.FOUR]: 4,
};

const CARD_FRAME = {
  [CARD_STYLE.ACCENT_BAR]: (
    <>
      <FrameRect />
      <rect
        x={FRAME_INSET}
        y={FRAME_INSET}
        width={ACCENT_BAR_WIDTH}
        height={FRAME_HEIGHT}
        className={glyphTone.accent()}
      />
    </>
  ),
  [CARD_STYLE.OUTLINED]: <FrameRect />,
  [CARD_STYLE.FILLED]: <FrameRect className={glyphTone.block()} />,
  [CARD_STYLE.RAISED]: (
    <>
      <FrameRect
        x={FRAME_INSET + RAISED_OFFSET.x}
        y={FRAME_INSET + RAISED_OFFSET.y}
        className={glyphTone.block()}
      />
      <FrameRect className={glyphTone.raised()} />
    </>
  ),
  [CARD_STYLE.PLAIN]: null,
} satisfies Record<TCardStyle, ReactNode>;

export const CardStyleTileGlyph = ({ value }: { value: TCardStyle }) => (
  <GlyphFrame>
    {CARD_FRAME[value]}
    <rect
      x={11}
      y={10}
      width={20}
      height={TEXT_LINE_HEIGHT}
      className={glyphTone.strong()}
    />
    <rect
      x={11}
      y={15}
      width={14}
      height={TEXT_LINE_HEIGHT}
      className={glyphTone.light()}
    />
  </GlyphFrame>
);

export const CornersGlyph = ({ value }: { value: TRadiusScale }) => (
  <GlyphFrame>
    <FrameRect rx={CORNER_RADIUS[value]} className={glyphTone.raised()} />
  </GlyphFrame>
);

export const DensityGlyph = ({ value }: { value: TDensity }) => (
  <GlyphFrame>
    {DENSITY_ROWS.map((row) => (
      <rect
        key={row}
        x={FRAME_INSET}
        y={FRAME_INSET + row * (TEXT_LINE_HEIGHT + DENSITY_GAP[value])}
        width={FRAME_WIDTH}
        height={TEXT_LINE_HEIGHT}
        className={row === 0 ? glyphTone.strong() : glyphTone.light()}
      />
    ))}
  </GlyphFrame>
);

export const ColumnsGlyph = ({ value }: { value: TGridColumns }) => {
  const count = COLUMN_COUNT[value];
  const columnWidth = (FRAME_WIDTH - FRAME_GAP * (count - 1)) / count;

  return (
    <GlyphFrame>
      {Array.from({ length: count }, (_, column) => (
        <rect
          key={column}
          x={FRAME_INSET + column * (columnWidth + FRAME_GAP)}
          y={FRAME_INSET}
          width={columnWidth}
          height={FRAME_HEIGHT}
          rx={1}
          className={glyphTone.block()}
        />
      ))}
    </GlyphFrame>
  );
};
