import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { CONTENT_LIST_VALUE } from '@platform/constants/content-type-values';
import { MOCK_REDIRECT_TYPE_NAME } from '@platform/testing/content-editor/redirect-fixtures';
import { POST_PAGE_TYPE } from '@shinefold/config/constants';
import {
  POST_PUBLISHED_AT_FIELD,
  REDIRECT_DESTINATION_FIELD,
  REDIRECT_IS_AUTOMATIC_FIELD,
} from '@shinefold/config/content-model';
import { CONTENT_COPY } from '@shinefold/db/constants';

import { contentListValuesByType } from './content-list-values';

describe(contentListValuesByType, () => {
  it('asks for each redirect field from the current copy', () => {
    const values = contentListValuesByType(CONTENT_SECTION.REDIRECTS);

    expect(values[MOCK_REDIRECT_TYPE_NAME]).toMatchObject({
      [REDIRECT_DESTINATION_FIELD]: {
        path: REDIRECT_DESTINATION_FIELD,
        copy: CONTENT_COPY.DRAFT,
      },
      [REDIRECT_IS_AUTOMATIC_FIELD]: {
        path: REDIRECT_IS_AUTOMATIC_FIELD,
        copy: CONTENT_COPY.DRAFT,
      },
    });
  });

  it('asks for a post’s published date from the live copy, and its topic', () => {
    const values = contentListValuesByType(CONTENT_SECTION.POSTS);

    expect(values[POST_PAGE_TYPE]).toMatchObject({
      [CONTENT_LIST_VALUE.PUBLISHED_AT]: {
        path: POST_PUBLISHED_AT_FIELD,
        copy: CONTENT_COPY.PUBLISHED,
      },
    });
    expect(values[POST_PAGE_TYPE]).toHaveProperty(CONTENT_LIST_VALUE.TOPIC_ID);
  });

  it('asks for no values for a section whose list shows none', () => {
    const values = contentListValuesByType(CONTENT_SECTION.LINKS);

    expect(values).toEqual({});
  });
});
