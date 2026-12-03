import { faker } from '@faker-js/faker';
import { HTTP_METHOD } from '@shinefold/config/constants';
import { z } from 'zod';

import { parseJsonBody } from './parse-json-body';

faker.seed(8695);

const MOCK_URL = faker.internet.url();
const MOCK_ID = faker.string.uuid();
const MOCK_SCHEMA = z.object({ id: z.string() });

const mockRequest = (body: string): Request =>
  new Request(MOCK_URL, { method: HTTP_METHOD.POST, body });

describe(parseJsonBody, () => {
  it('returns the body when it matches the schema', async () => {
    const request = mockRequest(JSON.stringify({ id: MOCK_ID }));

    await expect(parseJsonBody(request, MOCK_SCHEMA)).resolves.toEqual({
      id: MOCK_ID,
    });
  });

  it.each([
    { case: 'does not match the schema', body: JSON.stringify({}) },
    { case: 'is not JSON', body: faker.lorem.word() },
  ])('returns undefined when the body $case', async ({ body }) => {
    await expect(
      parseJsonBody(mockRequest(body), MOCK_SCHEMA),
    ).resolves.toBeUndefined();
  });
});
