import { MODULE_KIND } from '@shinefold/config/constants';

import { findModuleType, groupModuleTypesByKind } from './module-kind-groups';

describe(groupModuleTypesByKind, () => {
  it('groups the accepted module types by kind in the content model’s order', () => {
    expect(
      groupModuleTypesByKind([
        'module_postList',
        'module_cta',
        'module_faq',
        'module_newsletter',
      ]),
    ).toStrictEqual([
      { kind: MODULE_KIND.EXPLAINERS, types: ['module_faq'] },
      {
        kind: MODULE_KIND.CONVERSION,
        types: ['module_cta', 'module_newsletter'],
      },
      { kind: MODULE_KIND.POSTS, types: ['module_postList'] },
    ]);
  });

  it('leaves out types that are not modules', () => {
    expect(groupModuleTypesByKind(['page_home'])).toStrictEqual([]);
  });
});

describe(findModuleType, () => {
  it.each([
    { type: 'module_cta', expected: 'module_cta' },
    { type: 'page_home', expected: undefined },
  ])('finds $type as $expected', ({ type, expected }) => {
    expect(findModuleType(type)).toBe(expected);
  });
});
