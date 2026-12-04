import 'server-only';

import {
  CONTENT_TRASH_ITEM_KIND,
  type CONTENT_TRASH_LOG,
  CONTENT_TRASH_REFUSAL,
  type TContentTrashItemKind,
  type TContentTrashRefusal,
} from '@platform/constants/content-trash';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import type { TDocumentInUsePlace } from '@platform/server/content/document-in-use/document-in-use-places';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME, type TOutcome } from '@shinefold/config';
import type { TValueOf } from '@shinefold/config/utils';
import { isOneOf } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { values } from 'remeda';

export type TDocumentInUseRefusal = {
  outcome: typeof ACTION_OUTCOME.REFUSED;
  reason: typeof CONTENT_TRASH_REFUSAL.IN_USE;
  places: TDocumentInUsePlace[];
};

export type TPlainTrashRefusal = Exclude<
  TContentTrashRefusal,
  TDocumentInUseRefusal['reason']
>;

export type TContentTrashResult =
  | TOutcome<typeof ACTION_OUTCOME.SUCCESS>
  | { outcome: typeof ACTION_OUTCOME.REFUSED; reason: TPlainTrashRefusal }
  | TDocumentInUseRefusal
  | TOutcome<typeof ACTION_OUTCOME.SERVER_ERROR>;

type TContentTrashAccess =
  | { isAdmitted: true; context: TTenantMembershipContext }
  | { isAdmitted: false; refusal: TContentTrashResult };

type TContentTrashWrite = {
  failureEvent: TValueOf<typeof CONTENT_TRASH_LOG>;
  logContext: Record<string, string>;
  write: () => Promise<TContentTrashResult>;
};

const refused = (reason: TPlainTrashRefusal): TContentTrashAccess => ({
  isAdmitted: false,
  refusal: refusedOutcome(reason),
});

export const contentTrashSuccess = (): TContentTrashResult =>
  toOutcome(ACTION_OUTCOME.SUCCESS);

export const contentTrashRefusal = (
  reason: TPlainTrashRefusal,
): TContentTrashResult => refusedOutcome(reason);

export const documentInUseRefusal = (
  places: TDocumentInUsePlace[],
): TDocumentInUseRefusal => ({
  outcome: ACTION_OUTCOME.REFUSED,
  reason: CONTENT_TRASH_REFUSAL.IN_USE,
  places,
});

export const isContentTrashItemKind = (
  kind: unknown,
): kind is TContentTrashItemKind =>
  isOneOf(values(CONTENT_TRASH_ITEM_KIND), kind);

export const admitContentTrashAction = async (
  tenantId: string,
  { isManagerOnly }: { isManagerOnly: boolean },
): Promise<TContentTrashAccess> => {
  const parsed = tenantIdSchema.safeParse(tenantId);
  if (!parsed.success) return refused(CONTENT_TRASH_REFUSAL.NOT_FOUND);

  const context = await requireContentEditor(parsed.data);
  if (context.tenant.isArchived) return refused(CONTENT_TRASH_REFUSAL.ARCHIVED);
  if (isManagerOnly && !context.viewer.canManage) {
    return refused(CONTENT_TRASH_REFUSAL.NOT_ALLOWED);
  }

  return { isAdmitted: true, context };
};

export const runContentTrashWrite = async ({
  failureEvent,
  logContext,
  write,
}: TContentTrashWrite): Promise<TContentTrashResult> => {
  try {
    return await write();
  } catch (error) {
    logger.error(failureEvent, { ...logContext, ...toLoggableError(error) });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
