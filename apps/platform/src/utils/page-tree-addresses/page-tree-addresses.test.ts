import { MOCK_PARENT_PAGE_ADDRESS } from '@platform/testing/content-editor/page-editor-fixtures';
import { mockPageTreeRow } from '@platform/testing/content-editor/page-tree-fixtures';

import { pageTreeAddresses } from './page-tree-addresses';

const MOCK_CHILD_ADDRESS = `${MOCK_PARENT_PAGE_ADDRESS}/team`;

describe(pageTreeAddresses, () => {
  it('gives every placed page its address, nested ones included', () => {
    const child = mockPageTreeRow({ address: MOCK_CHILD_ADDRESS });
    const parent = mockPageTreeRow({
      address: MOCK_PARENT_PAGE_ADDRESS,
      children: [child],
    });

    expect(pageTreeAddresses([parent])).toEqual({
      [parent.id]: MOCK_PARENT_PAGE_ADDRESS,
      [child.id]: MOCK_CHILD_ADDRESS,
    });
  });

  it('leaves out a page without an address', () => {
    expect(pageTreeAddresses([mockPageTreeRow()])).toEqual({});
  });
});
