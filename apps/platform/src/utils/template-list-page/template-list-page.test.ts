import { PAGE_TEMPLATE_TYPE } from '@platform/constants/template-kinds';
import {
  MOCK_HOME_TEMPLATE_TYPE,
  mockTemplateListQuery,
  mockTemplateListRow,
} from '@platform/testing/content-editor/template-list-fixtures';
import { mockUntitledTitle } from '@platform/testing/content-editor/untitled-title';
import { LOCALE_ISO_CODES } from '@shinefold/config/constants';

import { toTemplateListPage } from './template-list-page';

const MOCK_HOME_ROW = mockTemplateListRow({
  type: MOCK_HOME_TEMPLATE_TYPE,
  title: 'Front',
});
const MOCK_LANDING_ROW = mockTemplateListRow({ title: 'Landing' });
const MOCK_CAMPAIGN_ROW = mockTemplateListRow({ title: 'Campaign' });
const MOCK_UNTITLED_ROW = mockTemplateListRow({ title: undefined });
const MOCK_ROWS = [
  MOCK_LANDING_ROW,
  MOCK_HOME_ROW,
  MOCK_CAMPAIGN_ROW,
  MOCK_UNTITLED_ROW,
];
const MOCK_SCOPE = {
  locale: LOCALE_ISO_CODES.EN,
  untitledTitle: mockUntitledTitle,
};

const listPage = (query = mockTemplateListQuery()) =>
  toTemplateListPage(MOCK_ROWS, query, MOCK_SCOPE);

const ids = (rows: readonly { id: string }[]) => rows.map(({ id }) => id);

describe(toTemplateListPage, () => {
  it('lists every template by name, the untitled under their kind’s name', () => {
    expect(ids(listPage().rows)).toEqual(
      ids([
        MOCK_CAMPAIGN_ROW,
        MOCK_HOME_ROW,
        MOCK_LANDING_ROW,
        MOCK_UNTITLED_ROW,
      ]),
    );
  });

  it('keeps only the chosen kind', () => {
    expect(
      ids(
        listPage(mockTemplateListQuery({ kind: MOCK_HOME_TEMPLATE_TYPE })).rows,
      ),
    ).toEqual(ids([MOCK_HOME_ROW]));
  });

  it('keeps only the names that match the search', () => {
    expect(
      ids(listPage(mockTemplateListQuery({ search: 'camp' })).rows),
    ).toEqual(ids([MOCK_CAMPAIGN_ROW]));
  });

  it('marks a template the only one of its kind', () => {
    const rows = listPage().rows;

    expect(rows.find(({ id }) => id === MOCK_HOME_ROW.id)?.isOnlyOfKind).toBe(
      true,
    );
    expect(
      rows
        .filter(({ type }) => type === PAGE_TEMPLATE_TYPE)
        .map(({ isOnlyOfKind }) => isOnlyOfKind),
    ).toEqual([false, false, false]);
  });

  it('counts and offers to copy every template, whatever the filter', () => {
    const page = listPage(
      mockTemplateListQuery({ kind: MOCK_HOME_TEMPLATE_TYPE }),
    );

    expect(page.sectionTotal).toBe(MOCK_ROWS.length);
    expect(ids(page.copySources)).toEqual(ids(MOCK_ROWS));
  });
});
