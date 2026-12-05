import {
  CONTENT_GLYPH_SIZE,
  CONTENT_GLYPH_TEST_ID,
} from '@platform/constants/content-glyph';
import { PAGE_KIND } from '@platform/constants/page-kind';
import { customRender, screen } from '@platform/testing/custom-render';
import { values } from 'remeda';

import { PageKindGlyph } from './page-kind-glyph';

const setup = customRender(PageKindGlyph, {
  kind: PAGE_KIND.PAGE,
  size: CONTENT_GLYPH_SIZE.ROW,
});

describe(`<${PageKindGlyph.name}/>`, () => {
  it.each(values(PAGE_KIND))('draws the %s glyph', (kind) => {
    setup({ kind });
    const glyph = screen.getByTestId(CONTENT_GLYPH_TEST_ID);

    expect(glyph).toBeInTheDocument();
  });
});
