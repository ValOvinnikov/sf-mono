import { MODULE_TYPE_GLYPH_SIZE } from '@platform/constants/module-type-glyph';
import { tv } from '@platform/utils/tv/tv';
import type { VariantProps } from 'tailwind-variants';

export const moduleTypeGlyphVariants = tv({
  base: ['shrink-0'],
  variants: {
    size: {
      [MODULE_TYPE_GLYPH_SIZE.TILE]: ['h-13 w-26'],
      [MODULE_TYPE_GLYPH_SIZE.ROW]: ['h-5 w-10'],
    },
  },
});

export type TModuleTypeGlyphVariants = VariantProps<
  typeof moduleTypeGlyphVariants
>;
