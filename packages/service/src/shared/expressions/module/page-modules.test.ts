import {
  MOCK_CTA_MODULE_ID,
  MOCK_FAQ_MODULE_ID,
} from '@shinefold/service/testing/modules/fixtures';
import {
  MOCK_HERO_MODULE_ID,
  MOCK_POST_LATEST_MODULE_ID,
} from '@shinefold/service/testing/pages/fixtures';
import { mockReference } from '@shinefold/service/testing/shared/fixtures';
import { evaluateGroqExpression } from '@shinefold/service/testing/shared/groq';

import {
  PAGE_MODULE_REFS_EXPRESSION,
  PAGE_MODULES_EXPRESSION,
} from './page-modules';

const MOCK_TEMPLATE_ID = 'template-1';
const MOCK_PAGE_ID = 'page-1';

const MODULES = [
  { _id: MOCK_HERO_MODULE_ID, _type: 'module_heroBlog' },
  { _id: MOCK_CTA_MODULE_ID, _type: 'module_cta' },
  { _id: MOCK_FAQ_MODULE_ID, _type: 'module_faq' },
  { _id: MOCK_POST_LATEST_MODULE_ID, _type: 'module_postLatest' },
];

function mockPage(fields: { template?: string; modules?: string[] }) {
  return {
    _id: MOCK_PAGE_ID,
    _type: 'page_home',
    ...(fields.template ? { template: mockReference(fields.template) } : {}),
    ...(fields.modules
      ? { modules: fields.modules.map((id) => mockReference(id, { _key: id })) }
      : {}),
  };
}

function mockTemplate(modules: string[]) {
  return {
    _id: MOCK_TEMPLATE_ID,
    _type: 'template_home',
    hero: mockReference(MOCK_HERO_MODULE_ID),
    modules: modules.map((id) => mockReference(id, { _key: id })),
  };
}

async function evaluate(expression: string, documents: unknown[]) {
  const [page] = documents;
  return evaluateGroqExpression(expression, [...documents, ...MODULES], page);
}

describe('PAGE_MODULES_EXPRESSION', () => {
  it('lists the template modules followed by the page own modules', async () => {
    const result = await evaluate(PAGE_MODULES_EXPRESSION, [
      mockPage({ template: MOCK_TEMPLATE_ID, modules: [MOCK_FAQ_MODULE_ID] }),
      mockTemplate([MOCK_CTA_MODULE_ID, MOCK_POST_LATEST_MODULE_ID]),
    ]);

    expect(result).toEqual([
      { _id: MOCK_CTA_MODULE_ID, _type: 'module_cta' },
      { _id: MOCK_POST_LATEST_MODULE_ID, _type: 'module_postLatest' },
      { _id: MOCK_FAQ_MODULE_ID, _type: 'module_faq' },
    ]);
  });

  it('lists only the page own modules when its template has none', async () => {
    const result = await evaluate(PAGE_MODULES_EXPRESSION, [
      mockPage({ template: MOCK_TEMPLATE_ID, modules: [MOCK_FAQ_MODULE_ID] }),
      mockTemplate([]),
    ]);

    expect(result).toEqual([{ _id: MOCK_FAQ_MODULE_ID, _type: 'module_faq' }]);
  });

  it('lists only the template modules for a page with none of its own', async () => {
    const result = await evaluate(PAGE_MODULES_EXPRESSION, [
      mockPage({ template: MOCK_TEMPLATE_ID }),
      mockTemplate([MOCK_CTA_MODULE_ID]),
    ]);

    expect(result).toEqual([{ _id: MOCK_CTA_MODULE_ID, _type: 'module_cta' }]);
  });

  it('lists nothing for a page with no template and no modules', async () => {
    expect(await evaluate(PAGE_MODULES_EXPRESSION, [mockPage({})])).toEqual([]);
  });
});

describe('PAGE_MODULE_REFS_EXPRESSION', () => {
  it('lists the template module refs followed by the page own refs', async () => {
    const result = await evaluate(PAGE_MODULE_REFS_EXPRESSION, [
      mockPage({ template: MOCK_TEMPLATE_ID, modules: [MOCK_FAQ_MODULE_ID] }),
      mockTemplate([MOCK_CTA_MODULE_ID]),
    ]);

    expect(result).toEqual([
      { _ref: MOCK_CTA_MODULE_ID },
      { _ref: MOCK_FAQ_MODULE_ID },
    ]);
  });
});
