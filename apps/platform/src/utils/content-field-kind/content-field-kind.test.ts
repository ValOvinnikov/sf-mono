import {
  CODE_HIGHLIGHTED_LINES_FIELD,
  CODE_LANGUAGE_FIELD,
} from '@platform/constants/code-language';
import { CONTENT_FIELD_KIND } from '@platform/constants/content-editor';
import {
  RICH_TEXT_TABLE_FIELD,
  RICH_TEXT_TABLE_MEMBER_TYPE,
} from '@platform/constants/rich-text-table';
import {
  MOCK_LINK_TYPE_NAME,
  MOCK_SOCIAL_LINKS,
} from '@platform/testing/content-editor/fixtures';
import { PORTABLE_TEXT_BLOCK_TYPE } from '@shinefold/config/constants';
import {
  field,
  findContentType,
  modulesField,
} from '@shinefold/config/content-model';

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

  it.each([
    {
      case: 'the rows of a table',
      typeName: PORTABLE_TEXT_BLOCK_TYPE.TABLE,
      fieldName: RICH_TEXT_TABLE_FIELD.ROWS,
      kind: CONTENT_FIELD_KIND.TABLE,
    },
    {
      case: 'the language of a code block',
      typeName: PORTABLE_TEXT_BLOCK_TYPE.CODE,
      fieldName: CODE_LANGUAGE_FIELD,
      kind: CONTENT_FIELD_KIND.CODE_LANGUAGE,
    },
    {
      case: 'the highlighted lines of a code block',
      typeName: PORTABLE_TEXT_BLOCK_TYPE.CODE,
      fieldName: CODE_HIGHLIGHTED_LINES_FIELD,
      kind: CONTENT_FIELD_KIND.HIGHLIGHTED_LINES,
    },
  ])('edits $case with its own kind', ({ typeName, fieldName, kind }) => {
    const type = findContentType(typeName);
    const ownField =
      type && 'fields' in type
        ? type.fields.find(({ name }) => name === fieldName)
        : undefined;

    expect(ownField && toContentFieldKind(ownField)).toBe(kind);
  });

  it('keeps a string named like a code language a string', () => {
    expect(toContentFieldKind(field.string(CODE_LANGUAGE_FIELD))).toBe(
      CONTENT_FIELD_KIND.STRING,
    );
  });

  it.each([
    { case: 'no members', of: [] },
    {
      case: 'members named like table rows',
      of: [field.object(RICH_TEXT_TABLE_MEMBER_TYPE.ROW, { fields: [] })],
    },
  ])('does not treat an array of $case as a table', ({ of }) => {
    const list = field.array(RICH_TEXT_TABLE_FIELD.ROWS, { of });

    expect(toContentFieldKind(list)).not.toBe(CONTENT_FIELD_KIND.TABLE);
  });
});
