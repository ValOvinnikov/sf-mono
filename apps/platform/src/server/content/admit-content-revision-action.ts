import 'server-only';

import { CONTENT_DOCUMENT_REFUSAL } from '@platform/constants/content-list';
import {
  CONTENT_SECTION_EDITORS,
  type TEditableContentSection,
} from '@platform/constants/content-section-editors';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import type { TTenantMembershipContext } from '@platform/server/auth/require-tenant-membership';
import { isEditableContentSection } from '@platform/utils/content-editor-section/content-editor-section';
import { tenantIdSchema } from '@platform/utils/tenant-id-schema/tenant-id-schema';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentDocumentEntry } from '@shinefold/db/queries/content-documents';
import { isOneOf } from '@shinefold/utils/primitives';
import { z } from 'zod';

const contentRevisionInputSchema = z.object({
  revision: z.number().int().nonnegative(),
});

export type TContentRevisionInput = z.infer<typeof contentRevisionInputSchema>;

type TContentRevisionAccess =
  | {
      isAdmitted: true;
      context: TTenantMembershipContext;
      section: TEditableContentSection;
      revision: number;
    }
  | {
      isAdmitted: false;
      reason:
        | typeof CONTENT_DOCUMENT_REFUSAL.NOT_FOUND
        | typeof CONTENT_DOCUMENT_REFUSAL.ARCHIVED;
    };

export const admitContentRevisionAction = async (
  tenantId: string,
  section: string,
  input: TContentRevisionInput,
): Promise<TContentRevisionAccess> => {
  const parsed = contentRevisionInputSchema.safeParse(input);
  if (
    !tenantIdSchema.safeParse(tenantId).success ||
    !isEditableContentSection(section) ||
    !parsed.success
  ) {
    return { isAdmitted: false, reason: CONTENT_DOCUMENT_REFUSAL.NOT_FOUND };
  }

  const context = await requireContentEditor(tenantId);
  if (context.tenant.isArchived) {
    return { isAdmitted: false, reason: CONTENT_DOCUMENT_REFUSAL.ARCHIVED };
  }

  return {
    isAdmitted: true,
    context,
    section,
    revision: parsed.data.revision,
  };
};

export const findSectionDocument = async (
  tenantId: string,
  section: TEditableContentSection,
  documentId: string,
): Promise<TMaybeUndefined<TContentDocumentEntry>> => {
  const entry = await queries.contentDocuments.getContentDocument(
    tenantId,
    documentId,
    CONTENT_COPY.DRAFT,
  );

  return entry &&
    isOneOf(CONTENT_SECTION_EDITORS[section].types, entry.document._type)
    ? entry
    : undefined;
};
