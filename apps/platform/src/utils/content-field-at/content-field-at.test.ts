import { POST_FIELD } from '@platform/constants/post-editor';
import {
  MOCK_MEMBER_KEY,
  MOCK_SOCIAL_LINKS,
} from '@platform/testing/content-editor/fixtures';
import {
  PERSON_TYPE,
  PORTABLE_TEXT_BLOCK_TYPE,
} from '@shinefold/config/constants';
import { findContentType } from '@shinefold/config/content-model';

import { contentFieldAt } from './content-field-at';

const MOCK_DOCUMENT = {
  [MOCK_SOCIAL_LINKS]: [{ _key: MOCK_MEMBER_KEY, _type: 'socialProfile' }],
};
const PERSON = findContentType(PERSON_TYPE);
const PERSON_FIELDS = PERSON && 'fields' in PERSON ? PERSON.fields : [];
const ROOT = { name: PERSON_TYPE, fields: PERSON_FIELDS };
const POST_TYPE = 'page_post';
const POST = findContentType(POST_TYPE);
const POST_ROOT = {
  name: POST_TYPE,
  fields: POST && 'fields' in POST ? POST.fields : [],
};
const MOCK_POST = {
  [POST_FIELD.CONTENT]: [
    { _key: MOCK_MEMBER_KEY, _type: PORTABLE_TEXT_BLOCK_TYPE.ASIDE },
  ],
};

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

  it('finds a field inside a member of a rich text through its type', () => {
    const at = contentFieldAt(
      POST_ROOT,
      [POST_FIELD.CONTENT, { _key: MOCK_MEMBER_KEY }, 'kind'],
      MOCK_POST,
    );

    expect(at?.copyKey).toBe('aside.fields.kind');
    expect(at?.steps).toEqual([
      { name: POST_FIELD.CONTENT, containerType: undefined },
      { memberKey: MOCK_MEMBER_KEY },
      { name: 'kind', containerType: undefined },
    ]);
  });
});
