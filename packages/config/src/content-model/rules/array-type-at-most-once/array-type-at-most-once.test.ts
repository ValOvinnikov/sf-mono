import { faker } from '@faker-js/faker';
import { mockRuleScope } from '@shinefold/config/testing/content-model/content-value';

import { checkArrayTypeAtMostOnce } from './array-type-at-most-once';

faker.seed(8368);

const MOCK_TYPE = faker.lorem.word();
const MOCK_OTHER_TYPE = `${MOCK_TYPE}Other`;

describe(checkArrayTypeAtMostOnce, () => {
  it.each([
    {
      case: 'the type appears twice',
      members: [MOCK_TYPE, MOCK_TYPE],
      expected: [{}],
    },
    {
      case: 'the type appears once',
      members: [MOCK_TYPE, MOCK_OTHER_TYPE],
      expected: [],
    },
    { case: 'the list is empty', members: [], expected: [] },
  ])('reports when $case', ({ members, expected }) => {
    expect(
      checkArrayTypeAtMostOnce(
        mockRuleScope({
          value: members.map((_type) => ({ _type })),
          params: { type: MOCK_TYPE },
        }),
      ),
    ).toEqual(expected);
  });

  it('passes an unset list', () => {
    expect(
      checkArrayTypeAtMostOnce(mockRuleScope({ params: { type: MOCK_TYPE } })),
    ).toEqual([]);
  });
});
