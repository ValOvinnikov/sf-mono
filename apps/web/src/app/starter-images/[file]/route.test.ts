import { faker } from '@faker-js/faker';
import {
  HTTP_STATUS,
  MEDIA_TYPE,
  REQUEST_HEADER,
  STARTER_PLACEHOLDER_IMAGE,
  STARTER_PLACEHOLDER_IMAGE_FILES,
} from '@shinefold/config';
import { CACHE_CONTROL, CACHE_CONTROL_HEADER } from '@web/constants/http';

import { GET } from './route';

faker.seed(8362);

const MOCK_ORIGIN = `https://${faker.internet.domainName()}`;

const requestFile = (file: string) =>
  GET(new Request(`${MOCK_ORIGIN}/starter-images/${file}`), {
    params: Promise.resolve({ file }),
  });

describe('GET /starter-images/[file]', () => {
  it.each(Object.values(STARTER_PLACEHOLDER_IMAGE))(
    'serves the %s placeholder byte-for-byte as a long-lived SVG',
    async (image) => {
      const { filename, svg } = STARTER_PLACEHOLDER_IMAGE_FILES[image];

      const response = await requestFile(filename);

      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(response.headers.get(REQUEST_HEADER.CONTENT_TYPE)).toBe(
        MEDIA_TYPE.SVG,
      );
      expect(response.headers.get(CACHE_CONTROL_HEADER)).toBe(
        CACHE_CONTROL.PUBLIC_IMMUTABLE,
      );
      expect(Buffer.from(await response.arrayBuffer())).toEqual(
        Buffer.from(svg),
      );
    },
  );

  it('answers any other file name with 404', async () => {
    const response = await requestFile(`${faker.lorem.slug()}.svg`);

    expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
  });
});
