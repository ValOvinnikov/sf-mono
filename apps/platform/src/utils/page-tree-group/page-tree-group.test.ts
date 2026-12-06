import { PAGE_TREE_GROUP } from '@platform/constants/page-tree';

import { toPageTreeGroup } from './page-tree-group';

describe(toPageTreeGroup, () => {
  it('keeps a known kind', () => {
    expect(toPageTreeGroup(PAGE_TREE_GROUP.LEGAL)).toBe(PAGE_TREE_GROUP.LEGAL);
  });

  it.each([undefined, 'NOT_A_KIND'])(
    'opens on the pages added for %s',
    (value) => {
      expect(toPageTreeGroup(value)).toBe(PAGE_TREE_GROUP.ADDED);
    },
  );
});
