import { ARIA_ROLE } from '@platform/constants/aria-role';

import { loadingStatusVariants } from './loading-status-variants';

export type TLoadingStatusProps = {
  isLoading: boolean;
  label: string;
};

export const LoadingStatus = ({ isLoading, label }: TLoadingStatusProps) => (
  <p role={ARIA_ROLE.STATUS} className={loadingStatusVariants()}>
    {isLoading && label}
  </p>
);
