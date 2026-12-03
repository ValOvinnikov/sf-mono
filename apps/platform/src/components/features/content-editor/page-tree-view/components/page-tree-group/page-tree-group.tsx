import { Heading } from '@platform/components/shared/heading';
import { useId, type ReactNode } from 'react';

import { pageTreeGroupVariants } from './page-tree-group-variants';

export type TPageTreeGroupProps = {
  title: string;
  children: ReactNode;
};

export const PageTreeGroup = ({ title, children }: TPageTreeGroupProps) => {
  const headingId = useId();
  const { root, heading } = pageTreeGroupVariants();

  return (
    <section className={root()} aria-labelledby={headingId}>
      <Heading id={headingId} level={2} size="smallTitle" className={heading()}>
        {title}
      </Heading>
      {children}
    </section>
  );
};
