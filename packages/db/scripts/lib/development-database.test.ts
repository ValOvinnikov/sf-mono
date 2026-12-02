import { faker } from '@faker-js/faker';

import { assertDevelopmentDatabase } from './development-database';

faker.seed(8291);

const MOCK_ENDPOINT = `ep-${faker.lorem.slug(2)}`;
const MOCK_REGION_HOST = `${faker.lorem.word()}.aws.neon.tech`;
const MOCK_DIRECT_HOST = `${MOCK_ENDPOINT}.${MOCK_REGION_HOST}`;
const MOCK_POOLED_HOST = `${MOCK_ENDPOINT}-pooler.${MOCK_REGION_HOST}`;
const MOCK_OTHER_HOST = `ep-${faker.lorem.slug(2)}.${MOCK_REGION_HOST}`;
const MOCK_TOOL = faker.lorem.slug(2);

function databaseUrl(host: string): string {
  return `postgresql://${faker.internet.username()}:${faker.internet.password()}@${host}/${faker.lorem.word()}`;
}

describe(assertDevelopmentDatabase, () => {
  it.each([
    ['the same host', MOCK_DIRECT_HOST, MOCK_DIRECT_HOST],
    ['the pooled form of the host', MOCK_POOLED_HOST, MOCK_DIRECT_HOST],
    ['the direct form of a pooled host', MOCK_DIRECT_HOST, MOCK_POOLED_HOST],
  ])('accepts %s', (_, urlHost, developmentHost) => {
    expect(() =>
      assertDevelopmentDatabase(
        MOCK_TOOL,
        databaseUrl(urlHost),
        developmentHost,
      ),
    ).not.toThrow();
  });

  it('refuses any other database', () => {
    expect(() =>
      assertDevelopmentDatabase(
        MOCK_TOOL,
        databaseUrl(MOCK_OTHER_HOST),
        MOCK_DIRECT_HOST,
      ),
    ).toThrow(`${MOCK_TOOL}: DATABASE_URL points at "${MOCK_OTHER_HOST}"`);
  });
});
