import { faker } from '@faker-js/faker';
import { mockContentModelContext } from '@shinefold/config/testing/content-model/content-model-context';
import {
  mockContentKey,
  mockRuleScope,
} from '@shinefold/config/testing/content-model/content-value';
import { values } from 'remeda';

import { MODULE_PACK } from '@shinefold/config/constants';

import { checkModulesEntitled } from './modules-entitled';

faker.seed(8368);

const MOCK_PRICING_KEY = mockContentKey();
const CTA_MODULE = { _type: 'module_cta', _key: mockContentKey() };
const PRICING_MODULE = { _type: 'module_pricing', _key: MOCK_PRICING_KEY };
const CORE_ONLY = mockContentModelContext({
  entitledModulePacks: [MODULE_PACK.CORE],
});
const GROWTH_PARAMS = { params: { modulePack: MODULE_PACK.GROWTH } };

describe(checkModulesEntitled, () => {
  it('reports each module outside the entitled packs, at its item', () => {
    expect(
      checkModulesEntitled(
        mockRuleScope({
          value: [CTA_MODULE, PRICING_MODULE],
          context: CORE_ONLY,
        }),
      ),
    ).toEqual([{ path: [{ _key: MOCK_PRICING_KEY }], ...GROWTH_PARAMS }]);
  });

  it('points at the index of an item without a key', () => {
    expect(
      checkModulesEntitled(
        mockRuleScope({
          value: [CTA_MODULE, { _type: PRICING_MODULE._type }],
          context: CORE_ONLY,
        }),
      ),
    ).toEqual([{ path: [1], ...GROWTH_PARAMS }]);
  });

  it.each([
    {
      case: 'every pack is entitled',
      value: [CTA_MODULE, PRICING_MODULE],
      context: mockContentModelContext({
        entitledModulePacks: values(MODULE_PACK),
      }),
    },
    { case: 'the page has no modules', value: undefined, context: CORE_ONLY },
  ])('passes when $case', ({ value, context }) => {
    expect(checkModulesEntitled(mockRuleScope({ value, context }))).toEqual([]);
  });
});
