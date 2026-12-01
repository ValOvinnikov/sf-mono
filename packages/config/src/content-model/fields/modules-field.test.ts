import { faker } from '@faker-js/faker';
import { mockFieldScope } from '@shinefold/config/testing/content-model/field-scope';

import { CONTENT_RULE, FIELD_KIND } from '@shinefold/config/constants';

import { isModuleTypeOnceOnPage, modulesField } from './modules-field';

faker.seed(8369);

const ONCE_TYPE = `module_${faker.lorem.word()}`;
const OTHER_TYPE = `module_${faker.string.alpha(8)}`;

const toModule = (type: string) => ({ _type: type, _key: faker.string.uuid() });

describe(isModuleTypeOnceOnPage, () => {
  it.each([
    {
      case: 'the only module of its type',
      modules: [ONCE_TYPE, OTHER_TYPE],
      expected: true,
    },
    {
      case: 'a module whose type repeats',
      modules: [ONCE_TYPE, ONCE_TYPE],
      expected: false,
    },
    { case: 'a page with no modules', modules: undefined, expected: true },
  ])('answers $case', ({ modules, expected }) => {
    const members = modules?.map(toModule);

    expect(
      isModuleTypeOnceOnPage(
        mockFieldScope({
          document: { modules: members },
          value: toModule(ONCE_TYPE),
        }),
      ),
    ).toBe(expected);
  });
});

describe(modulesField, () => {
  const ruleCodesOf = (type: string) => {
    const field = modulesField({
      extend: [ONCE_TYPE, OTHER_TYPE],
      once: [ONCE_TYPE],
    });

    if (field.kind !== FIELD_KIND.ARRAY) return [];

    return (
      field.of
        .find((member) => member.name === type)
        ?.rules?.map((rule) => ('code' in rule ? rule.code : undefined)) ?? []
    );
  };

  it('holds a type named once to one module per page', () => {
    expect(ruleCodesOf(ONCE_TYPE)).toStrictEqual([
      CONTENT_RULE.MODULE_ONCE_PER_PAGE,
    ]);
  });

  it('lets a type not named once repeat', () => {
    expect(ruleCodesOf(OTHER_TYPE)).toStrictEqual([]);
  });
});
