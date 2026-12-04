import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_MEMBER_KEY,
} from '@platform/testing/content-editor/fixtures';
import { mockReference } from '@platform/testing/content-editor/page-editor-fixtures';

import { strongReferencePaths } from './strong-reference-paths';

describe(strongReferencePaths, () => {
  it('finds a reference in a field, in a keyed member and in an unkeyed one', () => {
    const document = {
      profilePage: mockReference(MOCK_CONTENT_DOCUMENT_ID),
      items: [
        {
          _key: MOCK_MEMBER_KEY,
          headerAction: mockReference(MOCK_CONTENT_DOCUMENT_ID),
        },
      ],
      labels: [{ link: mockReference(MOCK_CONTENT_DOCUMENT_ID) }],
    };

    expect(strongReferencePaths(document, MOCK_CONTENT_DOCUMENT_ID)).toEqual([
      ['profilePage'],
      ['items', { _key: MOCK_MEMBER_KEY }, 'headerAction'],
      ['labels', 0, 'link'],
    ]);
  });

  it('skips a weak reference and a reference to another document', () => {
    const document = {
      profilePage: { ...mockReference(MOCK_CONTENT_DOCUMENT_ID), _weak: true },
      otherLink: mockReference(MOCK_MEMBER_KEY),
    };

    expect(strongReferencePaths(document, MOCK_CONTENT_DOCUMENT_ID)).toEqual(
      [],
    );
  });
});
