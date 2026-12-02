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
const MOCK_CTA_MODULE = { _type: 'module_cta', _key: mockContentKey() };
const MOCK_PRICING_MODULE = {
  _type: 'module_pricing',
  _key: MOCK_PRICING_KEY,
};
const MOCK_CORE_ONLY = mockContentModelContext({
  entitledModulePacks: [MODULE_PACK.CORE],
});

describe(checkModulesEntitled, () => {
  it.each([
    {
      case: 'at its key',
      module: MOCK_PRICING_MODULE,
      path: [{ _key: MOCK_PRICING_KEY }],
    },
    {
      case: 'at its index when it has no key',
      module: { _type: MOCK_PRICING_MODULE._type },
      path: [1],
    },
  ])(
    'reports a module outside the entitled packs $case',
    ({ module, path }) => {
      expect(
        checkModulesEntitled(
          mockRuleScope({
            value: [MOCK_CTA_MODULE, module],
            context: MOCK_CORE_ONLY,
          }),
        ),
      ).toEqual([{ path, params: { modulePack: MODULE_PACK.GROWTH } }]);
    },
  );

  it.each([
    {
      case: 'every pack is entitled',
      value: [MOCK_CTA_MODULE, MOCK_PRICING_MODULE],
      context: mockContentModelContext({
        entitledModulePacks: values(MODULE_PACK),
      }),
    },
    {
      case: 'the page has no modules',
      value: undefined,
      context: MOCK_CORE_ONLY,
    },
  ])('passes when $case', ({ value, context }) => {
    expect(checkModulesEntitled(mockRuleScope({ value, context }))).toEqual([]);
  });
});
