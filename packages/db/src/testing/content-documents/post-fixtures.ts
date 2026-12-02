import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import type { TContentDocument, TPostTakeaways } from '@shinefold/config/types';
import { buildTestContentDocument } from '@shinefold/db/testing/content-documents/fixtures';
import { createMockFaker } from '@shinefold/db/testing/mock-faker';

const postFaker = createMockFaker(84941);

export function buildTestPostTakeaways(): TPostTakeaways {
  return {
    _type: 'postTakeaways',
    summary: [
      {
        _type: 'block',
        _key: postFaker.string.alphanumeric(),
        children: [
          {
            _type: 'span',
            _key: postFaker.string.alphanumeric(),
            text: postFaker.lorem.sentence(),
          },
        ],
      },
    ],
  };
}

export function buildTestPost(
  overrides: Partial<TContentDocument> = {},
): TContentDocument {
  return buildTestContentDocument({ _type: POST_PAGE_TYPE, ...overrides });
}
