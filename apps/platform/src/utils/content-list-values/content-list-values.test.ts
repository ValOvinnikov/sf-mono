import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { MOCK_REDIRECT_TYPE_NAME } from '@platform/testing/content-editor/redirect-fixtures';
import {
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

  it('asks for no values for a section whose list shows none', () => {
    const values = contentListValuesByType(CONTENT_SECTION.LINKS);

    expect(values).toEqual({});
  });
});
