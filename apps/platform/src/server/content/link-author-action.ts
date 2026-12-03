'use server';

import {
  AUTHOR_LINK_FIELD_ERROR,
  AUTHOR_LINK_LOG,
  type TAuthorLinkFieldError,
} from '@platform/constants/author-link';
import {
  CONTENT_DOCUMENT_REFUSAL,
  type TContentDocumentRefusal,
} from '@platform/constants/content-list';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { toRuleMessageValues } from '@platform/utils/content-model-copy/content-model-copy';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { refusedOutcome } from '@platform/utils/refused-outcome/refused-outcome';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import { ACTION_OUTCOME } from '@shinefold/config';
import type { TActionResult, TReasonedFailure } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { okResult } from '@shinefold/utils';
import { hasLength } from '@shinefold/utils/primitives';
import { toOutcome } from '@shinefold/utils/to-outcome';
import { z } from 'zod';

import { publishNewPerson } from './publish-new-person';

const authorLinkChoiceSchema = z.union([
  z.strictObject({ personId: z.string().min(1).nullable() }),
  z.strictObject({ name: z.string().trim() }),
]);

export type TAuthorLinkChoice = z.input<typeof authorLinkChoiceSchema>;

export type TLinkAuthorResult = TActionResult<
  typeof ACTION_OUTCOME.REFUSED | typeof ACTION_OUTCOME.SERVER_ERROR,
  'name',
  TAuthorLinkFieldError,
  TContentDocumentRefusal
>;

const invalidName = (
  name: TReasonedFailure<TAuthorLinkFieldError>,
): TLinkAuthorResult => ({
  outcome: ACTION_OUTCOME.INVALID,
  fieldErrors: { name },
});

export const linkAuthorAction = async (
  tenantId: string,
  choice: TAuthorLinkChoice,
): Promise<TLinkAuthorResult> => {
  const parsedTenantId = tenantIdSchema.safeParse(tenantId);
  const parsed = authorLinkChoiceSchema.safeParse(choice);
  if (!parsedTenantId.success || !parsed.success) {
    return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }

  const { tenant, membership, viewer } = await requireContentEditor(
    parsedTenantId.data,
  );
  if (viewer.isOperator) {
    return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  }
  if (tenant.isArchived) {
    return refusedOutcome(CONTENT_DOCUMENT_REFUSAL.ARCHIVED);
  }

  const { data } = parsed;
  if ('name' in data && !hasLength(data.name)) {
    return invalidName({ reason: AUTHOR_LINK_FIELD_ERROR.NAME_REQUIRED });
  }

  try {
    const person =
      'personId' in data
        ? okResult(data.personId)
        : await publishNewPerson(tenant, membership.userId, data.name);
    if (!person.ok) {
      if (person.error) {
        return invalidName({
          reason: person.error.code,
          values: toRuleMessageValues(person.error.params),
        });
      }
      logger.error(AUTHOR_LINK_LOG.LINK_FAILED, { tenantId: tenant.id });
      return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
    }

    const linked = await queries.memberships.setMemberAuthorPersonId(
      tenant.id,
      membership.userId,
      person.data,
    );

    return linked.ok
      ? { outcome: ACTION_OUTCOME.SUCCESS }
      : refusedOutcome(CONTENT_DOCUMENT_REFUSAL.NOT_FOUND);
  } catch (error) {
    logger.error(AUTHOR_LINK_LOG.LINK_FAILED, {
      tenantId: tenant.id,
      ...toLoggableError(error),
    });
    return toOutcome(ACTION_OUTCOME.SERVER_ERROR);
  }
};
