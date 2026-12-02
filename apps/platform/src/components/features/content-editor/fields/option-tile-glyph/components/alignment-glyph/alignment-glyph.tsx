import {
  FRAME_WIDTH,
  GlyphFrame,
  HEADING_HEIGHT,
  TEXT_LINE_HEIGHT,
  alignedRowX,
  glyphTone,
} from '@platform/components/features/content-editor/fields/option-tile-glyph/components/glyph-frame/glyph-frame';
import type { TContentAlignment } from '@shinefold/config/constants';

const TEXT_ROWS = [
  { y: 6, width: 20, height: HEADING_HEIGHT, className: glyphTone.strong() },
  {
    y: 13,
    width: FRAME_WIDTH,
    height: TEXT_LINE_HEIGHT,
    className: glyphTone.light(),
  },
  { y: 17, width: 24, height: TEXT_LINE_HEIGHT, className: glyphTone.light() },
  { y: 21, width: 16, height: TEXT_LINE_HEIGHT, className: glyphTone.light() },
];

export const AlignmentGlyph = ({ value }: { value: TContentAlignment }) => (
  <GlyphFrame>
    {TEXT_ROWS.map(({ y, width, height, className }) => (
      <rect
        key={y}
        x={alignedRowX(value, width)}
        y={y}
        width={width}
        height={height}
        rx={1}
        className={className}
      />
    ))}
  </GlyphFrame>
);
