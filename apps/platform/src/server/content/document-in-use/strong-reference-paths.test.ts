import { mockDocumentReference } from '@platform/testing/content-editor/document-in-use-fixtures';
import {
  MOCK_CONTENT_DOCUMENT_ID,
  MOCK_MEMBER_KEY,
} from '@platform/testing/content-editor/fixtures';

import { strongReferencePaths } from './strong-reference-paths';

describe(strongReferencePaths, () => {
  it('finds a reference in a field, in a keyed member and in an unkeyed one', () => {
    const document = {
      profilePage: mockDocumentReference(),
      items: [{ _key: MOCK_MEMBER_KEY, headerAction: mockDocumentReference() }],
      labels: [{ link: mockDocumentReference() }],
    };

    expect(strongReferencePaths(document, MOCK_CONTENT_DOCUMENT_ID)).toEqual([
      ['profilePage'],
      ['items', { _key: MOCK_MEMBER_KEY }, 'headerAction'],
      ['labels', 0, 'link'],
    ]);
  });

  it('skips a weak reference and a reference to another document', () => {
    const document = {
      profilePage: mockDocumentReference({ _weak: true }),
      otherLink: mockDocumentReference({ _ref: MOCK_MEMBER_KEY }),
    };

    expect(strongReferencePaths(document, MOCK_CONTENT_DOCUMENT_ID)).toEqual(
      [],
    );
  });
});
