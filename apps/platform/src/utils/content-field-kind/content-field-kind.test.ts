import { CONTENT_FIELD_KIND } from '@platform/constants/content-editor';
import {
  MOCK_LINK_TYPE_NAME,
  MOCK_SOCIAL_LINKS,
} from '@platform/testing/content-editor/fixtures';
import { field, modulesField } from '@shinefold/config/content-model';

import { toContentFieldKind } from './content-field-kind';

describe(toContentFieldKind, () => {
  it('treats a list of section modules as modules', () => {
    expect(toContentFieldKind(modulesField())).toBe(
      CONTENT_FIELD_KIND.ARRAY_OF_MODULES,
    );
  });

  it('keeps a list of other references as references', () => {
    const linkList = field.array(MOCK_SOCIAL_LINKS, {
      of: [field.reference(MOCK_LINK_TYPE_NAME, { to: [MOCK_LINK_TYPE_NAME] })],
    });

    expect(toContentFieldKind(linkList)).toBe(
      CONTENT_FIELD_KIND.ARRAY_OF_REFERENCES,
    );
  });
});
