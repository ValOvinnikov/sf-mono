import { sortableRowGripVariants } from '@platform/components/shared/sortable-rows/components/sortable-row-grip/sortable-row-grip-variants';

export const PageTreeGripSpacer = () => (
  <span
    className={sortableRowGripVariants({ class: 'invisible' })}
    aria-hidden={true}
  />
);
