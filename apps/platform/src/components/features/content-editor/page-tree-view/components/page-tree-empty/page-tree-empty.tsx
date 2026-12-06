import { Text } from '@platform/components/shared/text';
import type { IWithChildren } from '@shinefold/config/react';

import { pageTreeEmptyVariants } from './page-tree-empty-variants';

export const PageTreeEmpty = ({ children }: IWithChildren) => (
  <div className={pageTreeEmptyVariants()}>
    <Text variant="meta">{children}</Text>
  </div>
);
