import { SANITY_BUILT_IN_TYPE } from '@platform/constants/content-editor';
import { MOCK_LINK_TYPE_NAME } from '@platform/testing/content-editor/fixtures';
import { PERSON_TYPE, TRANSLATED_PAGES } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';

import { referencedIds, referenceTargetTypes } from './reference-targets';

const targetsFaker = createMockFaker(8421);

const MOCK_LINK_ID = targetsFaker.string.uuid();
const MOCK_TAG_ID = targetsFaker.string.uuid();

describe(referenceTargetTypes, () => {
  it('lists the types a link’s page field can point to', () => {
    expect(referenceTargetTypes(MOCK_LINK_TYPE_NAME)).toEqual(
      TRANSLATED_PAGES.map(({ type }) => type),
    );
  });

  it('follows a type’s own fields to the documents they point to', () => {
    expect(referenceTargetTypes(PERSON_TYPE)).toEqual([MOCK_LINK_TYPE_NAME]);
  });
});

describe(referencedIds, () => {
  it('collects each document a value points to, however deep, once', () => {
    const value = {
      profilePage: {
        _type: SANITY_BUILT_IN_TYPE.REFERENCE,
        _ref: MOCK_LINK_ID,
      },
      tags: [
        {
          _key: MOCK_TAG_ID,
          _type: SANITY_BUILT_IN_TYPE.REFERENCE,
          _ref: MOCK_TAG_ID,
        },
        {
          _key: MOCK_LINK_ID,
          _type: SANITY_BUILT_IN_TYPE.REFERENCE,
          _ref: MOCK_LINK_ID,
        },
      ],
    };

    expect(referencedIds(value)).toEqual([MOCK_LINK_ID, MOCK_TAG_ID]);
  });
});
