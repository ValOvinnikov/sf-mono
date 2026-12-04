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

  it('edits the rows of a table as a table', () => {
    const table = findContentType(PORTABLE_TEXT_BLOCK_TYPE.TABLE);
    const rows =
      table && 'fields' in table
        ? table.fields.find(({ name }) => name === RICH_TEXT_TABLE_FIELD.ROWS)
        : undefined;

    expect(rows && toContentFieldKind(rows)).toBe(CONTENT_FIELD_KIND.TABLE);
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
