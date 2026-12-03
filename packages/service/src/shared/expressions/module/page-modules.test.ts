import {
  mockRawCtaRef,
  mockRawFaqRef,
  mockRawHeroRef,
  mockRawPostLatestRef,
} from '@shinefold/service/testing/pages/fixtures';
import {
  MOCK_TEMPLATE_REFERENCE,
  mockModuleReferences,
  mockTemplatedPageDocument,
  mockTemplateLayoutDocuments,
} from '@shinefold/service/testing/pages/template-layout/fixtures';
import { evaluateGroqExpression } from '@shinefold/service/testing/shared/groq';

import {
  PAGE_MODULE_REFS_EXPRESSION,
  PAGE_MODULES_EXPRESSION,
  TEMPLATE_HERO_EXPRESSION,
} from './page-modules';

const MOCK_PAGE_TYPE = 'page_home';
const MOCK_TEMPLATE_TYPE = 'template_home';

function mockPage(fields: { templated?: boolean; ownModules?: boolean }) {
  return mockTemplatedPageDocument({
    _type: MOCK_PAGE_TYPE,
    ...(fields.templated ? { template: MOCK_TEMPLATE_REFERENCE } : {}),
    ...(fields.ownModules
      ? { modules: mockModuleReferences([mockRawFaqRef()]) }
      : {}),
  });
}

function evaluate(
  expression: string,
  fields: Parameters<typeof mockPage>[0],
  templateModules = [mockRawCtaRef(), mockRawPostLatestRef()],
) {
  const page = mockPage(fields);
  return evaluateGroqExpression(
    expression,
    [
      page,
      ...mockTemplateLayoutDocuments({
        _type: MOCK_TEMPLATE_TYPE,
        modules: templateModules,
      }),
      mockRawFaqRef(),
    ],
    page,
  );
}

describe('PAGE_MODULES_EXPRESSION', () => {
  it('lists the template modules followed by the page own modules', async () => {
    expect(
      await evaluate(PAGE_MODULES_EXPRESSION, {
        templated: true,
        ownModules: true,
      }),
    ).toEqual([mockRawCtaRef(), mockRawPostLatestRef(), mockRawFaqRef()]);
  });

  it('lists only the page own modules when its template has none', async () => {
    expect(
      await evaluate(
        PAGE_MODULES_EXPRESSION,
        { templated: true, ownModules: true },
        [],
      ),
    ).toEqual([mockRawFaqRef()]);
  });

  it('lists only the template modules for a page with none of its own', async () => {
    expect(
      await evaluate(PAGE_MODULES_EXPRESSION, { templated: true }),
    ).toEqual([mockRawCtaRef(), mockRawPostLatestRef()]);
  });

  it('lists nothing for a page with no template and no modules', async () => {
    expect(await evaluate(PAGE_MODULES_EXPRESSION, {})).toEqual([]);
  });
});

describe('PAGE_MODULE_REFS_EXPRESSION', () => {
  it('lists the template module refs followed by the page own refs', async () => {
    expect(
      await evaluate(PAGE_MODULE_REFS_EXPRESSION, {
        templated: true,
        ownModules: true,
      }),
    ).toEqual(
      [mockRawCtaRef(), mockRawPostLatestRef(), mockRawFaqRef()].map(
        ({ _id }) => ({ _ref: _id }),
      ),
    );
  });
});

describe('TEMPLATE_HERO_EXPRESSION', () => {
  it('resolves the hero of the template the page references', async () => {
    expect(
      await evaluate(TEMPLATE_HERO_EXPRESSION, { templated: true }),
    ).toEqual(mockRawHeroRef());
  });

  it('resolves no hero for a page without a template', async () => {
    expect(await evaluate(TEMPLATE_HERO_EXPRESSION, {})).toBeNull();
  });
});
