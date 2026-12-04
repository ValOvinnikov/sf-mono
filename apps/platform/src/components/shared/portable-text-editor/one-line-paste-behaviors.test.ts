import { faker } from '@faker-js/faker';

import { toOneLine } from './one-line-paste-behaviors';

faker.seed(8885);

const MOCK_FIRST_LINE = faker.lorem.words(3);
const MOCK_SECOND_LINE = faker.lorem.words(3);
const MOCK_JOINED = `${MOCK_FIRST_LINE} ${MOCK_SECOND_LINE}`;

describe(toOneLine, () => {
  it.each([
    ['a line feed', `${MOCK_FIRST_LINE}\n${MOCK_SECOND_LINE}`],
    ['a Windows line break', `${MOCK_FIRST_LINE}\r\n${MOCK_SECOND_LINE}`],
    ['a paragraph gap', `${MOCK_FIRST_LINE}\n\n${MOCK_SECOND_LINE}`],
    ['indented lines', `  ${MOCK_FIRST_LINE}  \n  ${MOCK_SECOND_LINE}\n`],
  ])('joins lines split by %s with one space', (_, pasted) => {
    expect(toOneLine(pasted)).toBe(MOCK_JOINED);
  });

  it('keeps a single line as it is', () => {
    expect(toOneLine(MOCK_FIRST_LINE)).toBe(MOCK_FIRST_LINE);
  });
});
