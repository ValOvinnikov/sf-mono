import {
  MOCK_MEMBER_KEY,
  MOCK_SOCIAL_LINKS,
} from '@platform/testing/content-editor/fixtures';
import { PERSON_TYPE } from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';

import { contentFieldAt } from './content-field-at';

const MOCK_DOCUMENT = {
  [MOCK_SOCIAL_LINKS]: [{ _key: MOCK_MEMBER_KEY, _type: 'socialProfile' }],
};
const PERSON = findContentType(PERSON_TYPE);
const PERSON_FIELDS = PERSON && 'fields' in PERSON ? PERSON.fields : [];
const ROOT = { name: PERSON_TYPE, fields: PERSON_FIELDS };

describe(contentFieldAt, () => {
  it('finds a field inside an array member through its type', () => {
    const at = contentFieldAt(
      ROOT,
      [MOCK_SOCIAL_LINKS, { _key: MOCK_MEMBER_KEY }, 'platform'],
      MOCK_DOCUMENT,
    );

    expect(at?.copyKey).toBe('socialProfile.fields.platform');
    expect(at?.steps).toEqual([
      { name: MOCK_SOCIAL_LINKS, containerType: undefined },
      { memberKey: MOCK_MEMBER_KEY },
      { name: 'platform', containerType: undefined },
    ]);
  });

  it('finds nothing under a member that is not there', () => {
    expect(
      contentFieldAt(
        ROOT,
        [MOCK_SOCIAL_LINKS, { _key: 'missing' }, 'platform'],
        MOCK_DOCUMENT,
      ),
    ).toBeUndefined();
  });
});
