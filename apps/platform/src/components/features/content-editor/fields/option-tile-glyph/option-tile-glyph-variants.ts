import { tv } from '@platform/utils/tv/tv';

export const optionTileGlyphVariants = tv({
  slots: {
    frame: ['h-7 w-10 shrink-0'],
    strong: ['fill-platform-glyph-line-soft'],
    light: ['fill-platform-control-line-locked'],
    accent: ['fill-platform-glyph-accent'],
    block: ['fill-platform-glyph-fill'],
    outline: ['fill-none stroke-platform-control-line-locked'],
    raised: ['fill-platform-glyph-raised stroke-platform-control-line-locked'],
  },
});
