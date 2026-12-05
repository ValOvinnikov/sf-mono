import {
  CONTENT_GLYPH_SIZE,
  CONTENT_GLYPH_TEST_ID,
} from '@platform/constants/content-glyph';
import { customRender, screen } from '@platform/testing/custom-render';
import { MODULE_PACK_BY_TYPE } from '@shinefold/config';
import { keys } from 'remeda';

import { ModuleTypeGlyph } from './module-type-glyph';

const setup = customRender(ModuleTypeGlyph, {
  type: 'module_cta',
  size: CONTENT_GLYPH_SIZE.TILE,
});

describe(`<${ModuleTypeGlyph.name}/>`, () => {
  it.each(keys(MODULE_PACK_BY_TYPE))('draws the %s glyph', (type) => {
    setup({ type });
    const glyph = screen.getByTestId(CONTENT_GLYPH_TEST_ID);

    expect(glyph).toBeInTheDocument();
  });
});
