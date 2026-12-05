import type { TGlyph } from '@platform/components/shared/icon';
import { CONTENT_GLYPH_TEST_ID } from '@platform/constants/content-glyph';

import {
  contentGlyphVariants,
  type TContentGlyphVariants,
} from './content-glyph-variants';

export type TContentGlyphSize = NonNullable<TContentGlyphVariants['size']>;

export type TContentGlyphProps = {
  glyph: TGlyph;
  size: TContentGlyphSize;
};

export const ContentGlyph = ({ glyph: Glyph, size }: TContentGlyphProps) => (
  <Glyph
    aria-hidden={true}
    className={contentGlyphVariants({ size })}
    data-testid={CONTENT_GLYPH_TEST_ID}
  />
);
