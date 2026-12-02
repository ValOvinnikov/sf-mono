import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  MODULE_TYPE_GLYPH_SIZE,
  MODULE_TYPE_GLYPH_TEST_ID,
} from '@platform/constants/module-type-glyph';
import { customRender, screen } from '@platform/testing/custom-render';
import { MODULE_PACK_BY_TYPE } from '@shinefold/config';
import { keys } from 'remeda';

import { ModuleTypeGlyph } from './module-type-glyph';

const setup = customRender(ModuleTypeGlyph, {
  type: 'module_cta',
  size: MODULE_TYPE_GLYPH_SIZE.TILE,
});

describe(`<${ModuleTypeGlyph.name}/>`, () => {
  it.each(keys(MODULE_PACK_BY_TYPE))(
    'hides the %s glyph from screen readers',
    (type) => {
      setup({ type });
      const glyph = screen.getByTestId(MODULE_TYPE_GLYPH_TEST_ID);

      expect(glyph).toHaveAttribute(ARIA_ATTRIBUTE.HIDDEN, String(true));
    },
  );
});
