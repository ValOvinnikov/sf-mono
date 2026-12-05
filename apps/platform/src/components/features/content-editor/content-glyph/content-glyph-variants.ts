import { CONTENT_GLYPH_SIZE } from '@platform/constants/content-glyph';
import { tv } from '@platform/utils/tv/tv';
import type { VariantProps } from 'tailwind-variants';

export const contentGlyphVariants = tv({
  base: ['shrink-0'],
  variants: {
    size: {
      [CONTENT_GLYPH_SIZE.TILE]: ['h-13 w-26'],
      [CONTENT_GLYPH_SIZE.ROW]: ['h-5 w-10'],
    },
  },
});

export type TContentGlyphVariants = VariantProps<typeof contentGlyphVariants>;
