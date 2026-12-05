import type { IWithChildren } from '@shinefold/config/react';
import type { ReactNode } from 'react';

import { trashRowDetailVariants } from './trash-row-detail-variants';

export type TTrashRowDetailProps = IWithChildren & {
  phoneText: ReactNode;
};

export const TrashRowDetail = ({
  phoneText,
  children,
}: TTrashRowDetailProps) => {
  const { wide, phone } = trashRowDetailVariants();

  return (
    <>
      <span className={wide()}>{children}</span>
      <span className={phone()} aria-hidden={true}>
        {phoneText}
      </span>
    </>
  );
};
