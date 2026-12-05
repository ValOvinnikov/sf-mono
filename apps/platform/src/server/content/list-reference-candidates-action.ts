'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { listContentRows } from '@platform/server/content-editor/list-content-rows';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import {
  candidateAddressValues,
  type TReferenceCandidate,
  toReferenceCandidate,
} from '@platform/utils/reference-candidate/reference-candidate';
import { filterReferenceRows } from '@platform/utils/reference-filter/reference-filter';
import { REFERENCE_FILTER } from '@shinefold/config/constants';
import { z } from 'zod';

const listReferenceCandidatesInputSchema = z.object({
  tenantId: z.uuid(),
  documentId: z.string().min(1),
  types: z.array(z.string().min(1)).min(1),
  filter: z.enum(REFERENCE_FILTER).optional(),
});

type TListReferenceCandidatesInput = z.input<
  typeof listReferenceCandidatesInputSchema
>;

export type TListReferenceCandidatesResult =
  { isLoaded: true; candidates: TReferenceCandidate[] } | { isLoaded: false };

export const listReferenceCandidatesAction = async (
  input: TListReferenceCandidatesInput,
): Promise<TListReferenceCandidatesResult> => {
  const parsed = listReferenceCandidatesInputSchema.safeParse(input);
  if (!parsed.success) return { isLoaded: false };

  const { documentId, types, filter } = parsed.data;
  const { tenant } = await requireContentEditor(parsed.data.tenantId);

  try {
    const rows = await listContentRows(
      tenant.id,
      types,
      candidateAddressValues(types),
    );
    const offered = filterReferenceRows(rows, filter, {
      documentId,
      defaultLanguage: tenant.locale,
      entitledModulePacks: tenant.entitlements.modulePacks,
    });

    return {
      isLoaded: true,
      candidates: offered.map((row) =>
        toReferenceCandidate(row, tenant.locale),
      ),
    };
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.REFERENCE_CANDIDATES_FAILED, {
      tenantId: tenant.id,
      documentId,
      ...toLoggableError(error),
    });
    return { isLoaded: false };
  }
};
