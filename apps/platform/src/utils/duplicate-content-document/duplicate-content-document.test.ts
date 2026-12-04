import {
  MOCK_LINK_TITLE,
  MOCK_SCHEDULED_AT,
  mockLinkDocument,
  mockPostDocument,
} from '@platform/testing/content-editor/fixtures';
import { MOCK_COPY_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import {
  mockAutomaticRedirectDocument,
  mockRedirectDocument,
} from '@platform/testing/content-editor/redirect-fixtures';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import {
  POST_PUBLISHED_AT_FIELD,
  POST_TAKEAWAYS_FIELD,
  SLUG_FIELD,
} from '@shinefold/config/content-model';

import { duplicateContentDocument } from './duplicate-content-document';

describe(duplicateContentDocument, () => {
  it('keeps the content under the new id', () => {
    const source = mockLinkDocument();

    expect(duplicateContentDocument(source, MOCK_COPY_DOCUMENT_ID)).toEqual({
      ...source,
      _id: MOCK_COPY_DOCUMENT_ID,
    });
  });

  it('clears the address so the copy never collides', () => {
    const copy = duplicateContentDocument(
      mockLinkDocument({
        _type: POST_PAGE_TYPE,
        title: MOCK_LINK_TITLE,
        [SLUG_FIELD]: { current: MOCK_LINK_TITLE },
      }),
      MOCK_COPY_DOCUMENT_ID,
    );

    expect(copy).not.toHaveProperty(SLUG_FIELD);
    expect(copy.title).toBe(MOCK_LINK_TITLE);
  });

  it('clears a post’s publish date and summary, keeping the rest', () => {
    const copy = duplicateContentDocument(
      {
        ...mockPostDocument(),
        [POST_PUBLISHED_AT_FIELD]: MOCK_SCHEDULED_AT.toISOString(),
        [POST_TAKEAWAYS_FIELD]: { summary: [] },
      },
      MOCK_COPY_DOCUMENT_ID,
    );

    expect(copy).toEqual({
      ...mockPostDocument(),
      _id: MOCK_COPY_DOCUMENT_ID,
    });
  });

  it('makes a copy of an automatic redirect an ordinary one', () => {
    const copy = duplicateContentDocument(
      mockAutomaticRedirectDocument(),
      MOCK_COPY_DOCUMENT_ID,
    );

    expect(copy).toEqual({
      ...mockRedirectDocument(),
      _id: MOCK_COPY_DOCUMENT_ID,
    });
  });
});
