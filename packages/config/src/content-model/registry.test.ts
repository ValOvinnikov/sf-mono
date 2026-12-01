import {
  CAPABILITY_BY_MODULE_TYPE,
  CONTENT_TYPE_KIND,
  MODULE_PACK_BY_TYPE,
} from '@shinefold/config/constants';

import { findContentType, getModuleGate } from './registry';

const { MOCK_OBJECT_TYPE } = await vi.hoisted(async () => {
  const { CONTENT_TYPE_KIND: KIND } =
    await import('@shinefold/config/constants/content-model');
  const { faker } = await import('@faker-js/faker');

  faker.seed(8366);

  return {
    MOCK_OBJECT_TYPE: {
      name: faker.lorem.word(),
      kind: KIND.OBJECT,
      fields: [],
    },
  };
});

vi.mock('@shinefold/config/content-model/objects/registry', () => ({
  objectContentTypes: [MOCK_OBJECT_TYPE],
}));

describe(findContentType, () => {
  it('finds a type its family registers', () => {
    expect(findContentType(MOCK_OBJECT_TYPE.name)).toMatchObject({
      name: MOCK_OBJECT_TYPE.name,
      kind: CONTENT_TYPE_KIND.OBJECT,
    });
  });

  it('finds nothing for a name no family registers', () => {
    expect(findContentType(`${MOCK_OBJECT_TYPE.name}Missing`)).toBeUndefined();
  });
});

describe(getModuleGate, () => {
  it.each([
    {
      name: 'module_newsletter',
      expected: {
        pack: MODULE_PACK_BY_TYPE.module_newsletter,
        capability: CAPABILITY_BY_MODULE_TYPE.module_newsletter,
      },
    },
    {
      name: 'module_stats',
      expected: {
        pack: MODULE_PACK_BY_TYPE.module_stats,
        capability: undefined,
      },
    },
    { name: 'page_post', expected: { pack: null, capability: undefined } },
  ])('reads the pack and capability of $name', ({ name, expected }) => {
    expect(getModuleGate(name)).toEqual(expected);
  });
});
