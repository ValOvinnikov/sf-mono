import { PERSON_TYPE } from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';

import { contentFieldAt } from './content-field-at';

const MOCK_KEY = 'a1';
const MOCK_DOCUMENT = {
  socialLinks: [{ _key: MOCK_KEY, _type: 'socialProfile' }],
};
const PERSON = findContentType(PERSON_TYPE);
const PERSON_FIELDS = PERSON && 'fields' in PERSON ? PERSON.fields : [];
const ROOT = { name: PERSON_TYPE, fields: PERSON_FIELDS };

describe(contentFieldAt, () => {
  it('finds a field inside an array member through its type', () => {
    const at = contentFieldAt(
      ROOT,
      ['socialLinks', { _key: MOCK_KEY }, 'platform'],
      MOCK_DOCUMENT,
    );

    expect(at?.copyKey).toBe('socialProfile.fields.platform');
    expect(at?.steps).toEqual([
      { name: 'socialLinks', containerType: undefined },
      { memberKey: MOCK_KEY },
      { name: 'platform', containerType: undefined },
    ]);
  });

  it('finds nothing under a member that is not there', () => {
    expect(
      contentFieldAt(
        ROOT,
        ['socialLinks', { _key: 'missing' }, 'platform'],
        MOCK_DOCUMENT,
      ),
    ).toBeUndefined();
  });
});
