import { MOCK_LINK_TYPE_NAME } from '@platform/testing/content-editor/fixtures';
import { PERSON_TYPE, POST_PAGE_TYPE } from '@shinefold/config/constants';

import { hasAuthorField } from './author-field';

describe(hasAuthorField, () => {
  it.each([
    { type: POST_PAGE_TYPE, expected: true },
    { type: PERSON_TYPE, expected: false },
    { type: MOCK_LINK_TYPE_NAME, expected: false },
    { type: MOCK_LINK_TYPE_NAME.toUpperCase(), expected: false },
  ])('reads $type as having an author: $expected', ({ type, expected }) => {
    expect(hasAuthorField(type)).toBe(expected);
  });
});
