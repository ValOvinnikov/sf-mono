'use server';

import type { TTemplateModulePages } from '@platform/components/features/content-editor/page-editor-view/template-module-pages';
import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { TEMPLATE_KIND_TYPES } from '@platform/constants/template-kinds';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { loadTemplateModulePages } from '@platform/server/content-editor/load-template-module-pages';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { sectionMembers } from '@platform/utils/section-members/section-members';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { isOneOf } from '@shinefold/utils/primitives';
import { z } from 'zod';

const templateModulePagesInputSchema = z.object({
  tenantId: z.uuid(),
  templateId: z.string().min(1),
});

export type TLoadTemplateModulePages = (
  templateId: string,
) => Promise<TMaybeUndefined<TTemplateModulePages>>;

export const loadTemplateModulePagesAction = async (
  tenantId: string,
  templateId: string,
): Promise<TMaybeUndefined<TTemplateModulePages>> => {
  const parsed = templateModulePagesInputSchema.safeParse({
    tenantId,
    templateId,
  });
  if (!parsed.success) return undefined;

  const { tenant } = await requireContentEditor(parsed.data.tenantId);

  try {
    const entry = await queries.contentDocuments.getContentDocument(
      tenant.id,
      parsed.data.templateId,
      CONTENT_COPY.DRAFT,
    );
    if (!entry || !isOneOf(TEMPLATE_KIND_TYPES, entry.document._type)) {
      return undefined;
    }

    return await loadTemplateModulePages(
      tenant,
      sectionMembers(entry.document).map(({ id }) => id),
    );
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.TEMPLATE_MODULE_PAGES_FAILED, {
      tenantId: tenant.id,
      templateId: parsed.data.templateId,
      ...toLoggableError(error),
    });
    return undefined;
  }
};
