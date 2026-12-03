import { MOCK_LINK_TITLE } from '@platform/testing/content-editor/fixtures';
import { MOCK_NEW_DOCUMENT_ID } from '@platform/testing/content-editor/list-fixtures';
import {
  mockLinkedTextBlock,
  mockTextBlock,
} from '@platform/testing/portable-text-editor/fixtures';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import { reference } from '@shinefold/config/starter-content/starter-fields';

import { readLinkRefIds } from './read-link-ref-ids';

describe(readLinkRefIds, () => {
  it('collects the link of every link mark and skips other marks and blocks', () => {
    const ids = readLinkRefIds([
      mockTextBlock({ text: MOCK_LINK_TITLE }),
      mockLinkedTextBlock(MOCK_LINK_TITLE, {
        _type: PORTABLE_TEXT_BLOCK_TYPE.LINK_REF,
        link: reference(MOCK_NEW_DOCUMENT_ID),
      }),
      mockLinkedTextBlock(MOCK_LINK_TITLE, {
        _type: PORTABLE_TEXT_BLOCK_TYPE.COOKIE_PREFERENCES_LINK,
      }),
    ]);

    expect(ids).toEqual([MOCK_NEW_DOCUMENT_ID]);
  });
});
