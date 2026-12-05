import { ARIA_ATTRIBUTE } from '@platform/constants/aria-attribute';
import {
  CONTENT_GLYPH_SIZE,
  CONTENT_GLYPH_TEST_ID,
} from '@platform/constants/content-glyph';
import { customRender, screen } from '@platform/testing/custom-render';
import type { SVGProps } from 'react';
import { values } from 'remeda';

import { ContentGlyph } from './content-glyph';

const MockGlyph = (props: SVGProps<SVGSVGElement>) => <svg {...props} />;

const setup = customRender(ContentGlyph, {
  glyph: MockGlyph,
  size: CONTENT_GLYPH_SIZE.ROW,
});

describe(`<${ContentGlyph.name}/>`, () => {
  it.each(values(CONTENT_GLYPH_SIZE))(
    'hides the %s glyph from screen readers',
    (size) => {
      setup({ size });
      const glyph = screen.getByTestId(CONTENT_GLYPH_TEST_ID);

      expect(glyph).toHaveAttribute(ARIA_ATTRIBUTE.HIDDEN, String(true));
    },
  );
});
