import { TENANT_PROVISIONING_STATUS } from '@shinefold/db/constants';
import type { TTenant } from '@shinefold/db/schema/tenants';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';

export const isTenantProvisioned = ({
  contentSource,
  provisioningStatus,
  sanityProjectId,
}: Pick<
  TTenant,
  'contentSource' | 'provisioningStatus' | 'sanityProjectId'
>): boolean =>
  isPostgresContentSource(contentSource)
    ? provisioningStatus === TENANT_PROVISIONING_STATUS.READY
    : !!sanityProjectId;
