'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { listPageLanguages } from '@platform/server/content/list-page-languages';
import type { TPageLanguage } from '@platform/utils/link-page-languages/link-page-languages';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { z } from 'zod';

const listPageLanguagesInputSchema = z.object({
  tenantId: z.uuid(),
  pageId: z.string().min(1),
});

type TListPageLanguagesInput = z.input<typeof listPageLanguagesInputSchema>;

export type TListPageLanguagesResult =
  { isLoaded: true; languages: TPageLanguage[] } | { isLoaded: false };

export const listPageLanguagesAction = async (
  input: TListPageLanguagesInput,
): Promise<TListPageLanguagesResult> => {
  const parsed = listPageLanguagesInputSchema.safeParse(input);
  if (!parsed.success) return { isLoaded: false };

  const { pageId } = parsed.data;
  const { tenant } = await requireContentEditor(parsed.data.tenantId);

  try {
    return {
      isLoaded: true,
      languages: await listPageLanguages(tenant.id, pageId, tenant.locale),
    };
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.PAGE_LANGUAGES_FAILED, {
      tenantId: tenant.id,
      pageId,
      ...toLoggableError(error),
    });
    return { isLoaded: false };
  }
};
