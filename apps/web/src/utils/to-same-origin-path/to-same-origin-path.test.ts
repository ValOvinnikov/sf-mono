import { faker } from '@faker-js/faker';

import { toSameOriginPath } from './to-same-origin-path';

faker.seed(8477);

const MOCK_ORIGIN = new URL(faker.internet.url()).origin;
const MOCK_OTHER_HOST = `${faker.internet.domainName()}.example`;
const MOCK_CURRENT_HREF = `${MOCK_ORIGIN}/${faker.lorem.slug()}`;
const MOCK_PATH = `/${faker.lorem.slug()}?${faker.lorem.word()}=${faker.string.alphanumeric(12)}`;

describe(toSameOriginPath, () => {
  it.each([
    ['an address on the current origin', `${MOCK_ORIGIN}${MOCK_PATH}`],
    ['a path relative to the current address', MOCK_PATH],
  ])('returns the path and query of %s', (_label, address) => {
    expect(toSameOriginPath(address, MOCK_CURRENT_HREF)).toBe(MOCK_PATH);
  });

  it.each([
    ['an address on another origin', `https://${MOCK_OTHER_HOST}${MOCK_PATH}`],
    [
      'a protocol-relative address on another host',
      `//${MOCK_OTHER_HOST}${MOCK_PATH}`,
    ],
    ['a script address', 'javascript:alert(1)'],
  ])('refuses %s', (_label, address) => {
    expect(toSameOriginPath(address, MOCK_CURRENT_HREF)).toBeUndefined();
  });
});
