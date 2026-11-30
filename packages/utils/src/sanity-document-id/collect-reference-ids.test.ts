import { collectReferenceIds } from './collect-reference-ids';

const MOCK_FIRST_ID = 'module-1';
const MOCK_SECOND_ID = 'person-1';

describe(collectReferenceIds, () => {
  it('collects every reference id nested in objects and arrays', () => {
    expect(
      collectReferenceIds({
        hero: { _type: 'reference', _ref: MOCK_FIRST_ID },
        items: [{ _key: 'a', author: { _ref: MOCK_SECOND_ID } }],
      }),
    ).toEqual([MOCK_FIRST_ID, MOCK_SECOND_ID]);
  });

  it('returns nothing for a value without references', () => {
    expect(collectReferenceIds({ title: MOCK_FIRST_ID })).toEqual([]);
  });
});
