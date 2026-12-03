import { MEMBERSHIP_ROLE, type TMembershipRole } from '@shinefold/db/constants';

export const CONTENT_EDITOR_ROLES: readonly TMembershipRole[] = [
  MEMBERSHIP_ROLE.OWNER,
  MEMBERSHIP_ROLE.EDITOR,
];
