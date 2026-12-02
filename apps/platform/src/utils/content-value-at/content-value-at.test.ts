import { readContentValueAt, writeContentValueAt } from './content-value-at';

const MOCK_KEY = 'a1';
const MOCK_OTHER = { _key: 'b2', title: 'Other' };
const MOCK_DOCUMENT = {
  items: [{ _key: MOCK_KEY, title: 'First' }, MOCK_OTHER],
};

describe(readContentValueAt, () => {
  it('reads a field inside a member by its key', () => {
    expect(
      readContentValueAt(MOCK_DOCUMENT, ['items', { _key: MOCK_KEY }, 'title']),
    ).toBe('First');
  });
});

describe(writeContentValueAt, () => {
  it('writes only the member with the key, keeping the others', () => {
    const written = writeContentValueAt(
      MOCK_DOCUMENT,
      [{ name: 'items' }, { memberKey: MOCK_KEY }, { name: 'title' }],
      'Changed',
    );

    expect(written).toEqual({
      items: [{ _key: MOCK_KEY, title: 'Changed' }, MOCK_OTHER],
    });
  });
});
