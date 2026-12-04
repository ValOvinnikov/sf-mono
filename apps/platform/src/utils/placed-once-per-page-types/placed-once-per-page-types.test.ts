import {
  MOCK_CTA_MODULE_TYPE,
  MOCK_FAQ_MODULE_TYPE,
  mockModuleMember,
} from '@platform/testing/content-editor/page-editor-fixtures';
import { readReferenceMemberFields } from '@platform/utils/reference-value/reference-value';
import { modulesField } from '@shinefold/config/content-model';

import { placedOncePerPageTypes } from './placed-once-per-page-types';

const MEMBER_FIELDS = readReferenceMemberFields(
  modulesField({
    extend: [MOCK_FAQ_MODULE_TYPE],
    once: [MOCK_FAQ_MODULE_TYPE],
  }),
);

describe(placedOncePerPageTypes, () => {
  it.each([
    {
      name: 'a once-per-page type already placed',
      members: [mockModuleMember(MOCK_FAQ_MODULE_TYPE)],
      expected: [MOCK_FAQ_MODULE_TYPE],
    },
    {
      name: 'a type the page may repeat',
      members: [mockModuleMember(MOCK_CTA_MODULE_TYPE)],
      expected: [],
    },
    { name: 'an empty page', members: [], expected: [] },
  ])('locks $name as $expected', ({ members, expected }) => {
    expect([...placedOncePerPageTypes(MEMBER_FIELDS, members)]).toStrictEqual(
      expected,
    );
  });
});
