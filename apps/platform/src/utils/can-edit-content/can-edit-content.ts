import { CONTENT_EDITOR_ROLES } from '@platform/constants/content-editor-roles';
import type { TContentSource, TMembershipRole } from '@shinefold/db/constants';
import { isPostgresContentSource } from '@shinefold/db/utils/content-source/content-source';

export const canEditContent = (
  contentSource: TContentSource,
  role: TMembershipRole,
): boolean =>
  isPostgresContentSource(contentSource) && CONTENT_EDITOR_ROLES.includes(role);
