import {
  MOCK_MEMBER_KEY,
  MOCK_OTHER_MEMBER_KEY,
} from '@platform/testing/content-editor/fixtures';

import { readContentValueAt, writeContentValueAt } from './content-value-at';

const MOCK_OTHER = { _key: MOCK_OTHER_MEMBER_KEY, title: 'Other' };
const MOCK_DOCUMENT = {
  items: [{ _key: MOCK_MEMBER_KEY, title: 'First' }, MOCK_OTHER],
};

describe(readContentValueAt, () => {
  it('reads a field inside a member by its key', () => {
    expect(
      readContentValueAt(MOCK_DOCUMENT, [
        'items',
        { _key: MOCK_MEMBER_KEY },
        'title',
      ]),
    ).toBe('First');
  });
});

describe(writeContentValueAt, () => {
  it('writes only the member with the key, keeping the others', () => {
    const written = writeContentValueAt(
      MOCK_DOCUMENT,
      [{ name: 'items' }, { memberKey: MOCK_MEMBER_KEY }, { name: 'title' }],
      'Changed',
    );

    expect(written).toEqual({
      items: [{ _key: MOCK_MEMBER_KEY, title: 'Changed' }, MOCK_OTHER],
    });
  });
});
