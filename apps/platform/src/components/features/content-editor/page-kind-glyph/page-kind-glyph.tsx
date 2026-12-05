import {
  ContentGlyph,
  type TContentGlyphSize,
} from '@platform/components/features/content-editor/content-glyph';
import type { TPageKind } from '@platform/constants/page-kind';

import { PAGE_KIND_GLYPH_REGISTRY } from './page-kind-glyph-registry';

export type TPageKindGlyphProps = {
  kind: TPageKind;
  size: TContentGlyphSize;
};

export const PageKindGlyph = ({ kind, size }: TPageKindGlyphProps) => (
  <ContentGlyph glyph={PAGE_KIND_GLYPH_REGISTRY[kind]} size={size} />
);
