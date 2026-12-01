import { faker } from '@faker-js/faker';
import {
  mockRuleScope,
  mockTextBlock,
} from '@shinefold/config/testing/content-model/content-value';

import { checkMaxWords } from './max-words';

faker.seed(8368);

const MOCK_LIMIT = faker.number.int({ min: 3, max: 9 });
const toWords = (count: number) => faker.lorem.words(count);

describe(checkMaxWords, () => {
  it('reports blocks over the limit with the count', () => {
    expect(
      checkMaxWords(
        mockRuleScope({
          value: [
            mockTextBlock(toWords(MOCK_LIMIT)),
            mockTextBlock(toWords(1)),
          ],
          params: { limit: MOCK_LIMIT },
        }),
      ),
    ).toEqual([{ params: { count: MOCK_LIMIT + 1 } }]);
  });

  it.each([
    {
      case: 'blocks at the limit',
      value: [mockTextBlock(toWords(MOCK_LIMIT))],
    },
    { case: 'unset blocks', value: undefined },
    { case: 'a null block', value: [null] },
    {
      case: 'a block whose children are not a list',
      value: [{ _type: 'block', children: {} }],
    },
    { case: 'a null span', value: [{ _type: 'block', children: [null] }] },
  ])('passes $case', ({ value }) => {
    expect(
      checkMaxWords(mockRuleScope({ value, params: { limit: MOCK_LIMIT } })),
    ).toEqual([]);
  });
});
