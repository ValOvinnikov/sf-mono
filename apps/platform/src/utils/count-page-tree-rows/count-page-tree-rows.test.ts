import { mockPageTreeRow } from '@platform/testing/content-editor/page-tree-fixtures';

import { countPageTreeRows } from './count-page-tree-rows';

describe(countPageTreeRows, () => {
  it('counts every page in every group, nested ones included', () => {
    const tree = {
      site: [mockPageTreeRow({ children: [mockPageTreeRow()] })],
      added: [
        mockPageTreeRow({
          children: [mockPageTreeRow({ children: [mockPageTreeRow()] })],
        }),
      ],
      legal: [mockPageTreeRow()],
    };

    expect(countPageTreeRows(tree)).toBe(6);
  });

  it('counts nothing in an empty tree', () => {
    expect(countPageTreeRows({ site: [], added: [], legal: [] })).toBe(0);
  });
});
