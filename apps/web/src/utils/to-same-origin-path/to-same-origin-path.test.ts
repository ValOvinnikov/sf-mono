import { faker } from '@faker-js/faker';

import { toSameOriginPath } from './to-same-origin-path';

faker.seed(8477);

const MOCK_ORIGIN = new URL(faker.internet.url()).origin;
const MOCK_OTHER_ORIGIN = `https://${faker.internet.domainName()}.example`;
const MOCK_CURRENT_HREF = `${MOCK_ORIGIN}/${faker.lorem.slug()}`;
const MOCK_PATH = `/${faker.lorem.slug()}?${faker.lorem.word()}=${faker.string.alphanumeric(12)}`;

describe(toSameOriginPath, () => {
  it('returns the path and query of an address on the current origin', () => {
    expect(
      toSameOriginPath(`${MOCK_ORIGIN}${MOCK_PATH}`, MOCK_CURRENT_HREF),
    ).toBe(MOCK_PATH);
  });

  it('accepts a path relative to the current address', () => {
    expect(toSameOriginPath(MOCK_PATH, MOCK_CURRENT_HREF)).toBe(MOCK_PATH);
  });

  it('refuses an address on another origin', () => {
    expect(
      toSameOriginPath(`${MOCK_OTHER_ORIGIN}${MOCK_PATH}`, MOCK_CURRENT_HREF),
    ).toBeUndefined();
  });

  it('refuses a protocol-relative address on another host', () => {
    expect(
      toSameOriginPath(
        `//${new URL(MOCK_OTHER_ORIGIN).host}${MOCK_PATH}`,
        MOCK_CURRENT_HREF,
      ),
    ).toBeUndefined();
  });

  it('refuses a script address', () => {
    expect(
      toSameOriginPath('javascript:alert(1)', MOCK_CURRENT_HREF),
    ).toBeUndefined();
  });
});
