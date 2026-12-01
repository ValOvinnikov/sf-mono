import { mockRuleScope } from '@shinefold/config/testing/content-model/content-value';

import { TABLE_COLUMN_WARNING_THRESHOLD } from '@shinefold/config/constants';

import { checkTableColumnCount } from './table-column-count';

const toTable = (columns: number) => ({
  rows: [{ cells: Array.from({ length: columns }, () => ({})) }],
});

describe(checkTableColumnCount, () => {
  it('reports a row at the column threshold', () => {
    expect(
      checkTableColumnCount(
        mockRuleScope({ value: toTable(TABLE_COLUMN_WARNING_THRESHOLD) }),
      ),
    ).toEqual([{ params: { limit: TABLE_COLUMN_WARNING_THRESHOLD } }]);
  });

  it.each([
    {
      case: 'rows under the threshold',
      value: toTable(TABLE_COLUMN_WARNING_THRESHOLD - 1),
    },
    { case: 'no table', value: undefined },
  ])('passes $case', ({ value }) => {
    expect(checkTableColumnCount(mockRuleScope({ value }))).toEqual([]);
  });
});
