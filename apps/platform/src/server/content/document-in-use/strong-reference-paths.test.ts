import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_MEMBER_KEY,
} from '@platform/testing/content-editor/fixtures';

import { strongReferencePaths } from './strong-reference-paths';

const reference = (overrides: Record<string, unknown> = {}) => ({
  _type: 'reference',
  _ref: MOCK_CONTENT_DOCUMENT_ID,
  ...overrides,
});

describe(strongReferencePaths, () => {
  it('finds a reference in a field, in a keyed member and in an unkeyed one', () => {
    const document = {
      profilePage: reference(),
      items: [{ _key: MOCK_MEMBER_KEY, headerAction: reference() }],
      labels: [{ link: reference() }],
    };

    expect(strongReferencePaths(document, MOCK_CONTENT_DOCUMENT_ID)).toEqual([
      ['profilePage'],
      ['items', { _key: MOCK_MEMBER_KEY }, 'headerAction'],
      ['labels', 0, 'link'],
    ]);
  });

  it('skips a weak reference and a reference to another document', () => {
    const document = {
      profilePage: reference({ _weak: true }),
      otherLink: reference({ _ref: MOCK_MEMBER_KEY }),
    };

    expect(strongReferencePaths(document, MOCK_CONTENT_DOCUMENT_ID)).toEqual(
      [],
    );
  });
});
