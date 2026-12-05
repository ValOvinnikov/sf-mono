import {
  ContentGlyph,
  type TContentGlyphSize,
} from '@platform/components/features/content-editor/content-glyph';
import type { TModuleType } from '@shinefold/config';

import { MODULE_TYPE_GLYPH_REGISTRY } from './module-type-glyph-registry';

export type TModuleTypeGlyphProps = {
  type: TModuleType;
  size: TContentGlyphSize;
};

export const ModuleTypeGlyph = ({ type, size }: TModuleTypeGlyphProps) => (
  <ContentGlyph glyph={MODULE_TYPE_GLYPH_REGISTRY[type]} size={size} />
);
