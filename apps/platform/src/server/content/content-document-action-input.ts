import 'server-only';

import {
  CONTENT_DOCUMENT_REFUSAL,
  type TContentDocumentRefusal,
} from '@platform/constants/content-list';
import type { TContentAction } from '@platform/constants/content-permissions';
import { CONTENT_SECTION_EDITORS } from '@platform/constants/content-section-editors';
import type { TPlatformViewer } from '@platform/server/auth/platform-viewer';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { isContentDocumentSection } from '@platform/utils/content-editor-section/content-editor-section';
import { canTakeContentAction } from '@platform/utils/content-permissions/content-permissions';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME, type TOutcome } from '@shinefold/config';
import { isPermanentContentType } from '@shinefold/config/content-model';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { isOneOf } from '@shinefold/utils/primitives';

export type TNewContentDocumentResult =
  | { outcome: typeof ACTION_OUTCOME.SUCCESS; id: string }
  | { outcome: typeof ACTION_OUTCOME.REFUSED; reason: TContentDocumentRefusal }
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

export const refusedNewDocument = (
  reason: TContentDocumentRefusal,
): TNewContentDocumentResult => ({ outcome: ACTION_OUTCOME.REFUSED, reason });

type TContentEditorAccess =
  | {
      isAdmitted: true;
      context: TTenantMembershipContext;
      types: readonly string[];
    }
  | { isAdmitted: false; refusal: TNewContentDocumentResult };

export const admitContentDocumentAction = async (
  tenantId: string,
  section: string,
): Promise<TContentEditorAccess> => {
  const parsed = tenantIdSchema.safeParse(tenantId);
  if (!parsed.success || !isContentDocumentSection(section)) {
    return {
      isAdmitted: false,
      refusal: refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND),
    };
  }

  const context = await requireContentEditor(parsed.data);
  if (context.tenant.isArchived) {
    return {
      isAdmitted: false,
      refusal: refusedNewDocument(CONTENT_DOCUMENT_REFUSAL.ARCHIVED),
    };
  }

  return {
    isAdmitted: true,
    context,
    types: CONTENT_SECTION_EDITORS[section].types,
  };
};

type TDocumentTypeRefusal = (typeof CONTENT_DOCUMENT_REFUSAL)[
  'NOT_FOUND' | 'PERMANENT' | 'OWNER_ONLY'];

type TContentActionAsk = {
  viewer: TPlatformViewer;
  action: TContentAction;
};

export const documentTypeRefusal = (
  types: readonly string[],
  type: TMaybeUndefined<string>,
  { viewer, action }: TContentActionAsk,
): TMaybeUndefined<TDocumentTypeRefusal> => {
  if (!type || !isOneOf(types, type)) return CONTENT_DOCUMENT_REFUSAL.NOT_FOUND;
  if (isPermanentContentType(type)) return CONTENT_DOCUMENT_REFUSAL.PERMANENT;

  return canTakeContentAction(viewer, type, action)
    ? undefined
    : CONTENT_DOCUMENT_REFUSAL.OWNER_ONLY;
};
