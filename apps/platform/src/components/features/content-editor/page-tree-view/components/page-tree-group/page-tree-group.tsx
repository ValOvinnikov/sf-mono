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
      <h2 id={headingId} className={heading()}>
        {title}
      </h2>
      {children}
    </section>
  );
};
