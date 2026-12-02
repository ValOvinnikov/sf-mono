import { MODULE_TYPE_GLYPH_TEST_ID } from '@platform/constants/module-type-glyph';
import type { TModuleType } from '@shinefold/config';

import { MODULE_TYPE_GLYPH_REGISTRY } from './module-type-glyph-registry';
import {
  moduleTypeGlyphVariants,
  type TModuleTypeGlyphVariants,
} from './module-type-glyph-variants';

export type TModuleTypeGlyphProps = {
  type: TModuleType;
  size: NonNullable<TModuleTypeGlyphVariants['size']>;
};

export const ModuleTypeGlyph = ({ type, size }: TModuleTypeGlyphProps) => {
  const Glyph = MODULE_TYPE_GLYPH_REGISTRY[type];

  return (
    <Glyph
      aria-hidden={true}
      className={moduleTypeGlyphVariants({ size })}
      data-testid={MODULE_TYPE_GLYPH_TEST_ID}
    />
  );
};
