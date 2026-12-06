import 'server-only';

import {
  PAGE_TREE_GROUP_COOKIE,
  type TPageTreeGroup,
} from '@platform/constants/page-tree';
import { toPageTreeGroup } from '@platform/utils/page-tree-group/page-tree-group';
import { cookies } from 'next/headers';

export const resolvePageTreeGroup = async (): Promise<TPageTreeGroup> =>
  toPageTreeGroup((await cookies()).get(PAGE_TREE_GROUP_COOKIE)?.value);
