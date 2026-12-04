import 'server-only';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { listPageLanguages } from '@platform/server/content/list-page-languages';
import {
  linkNotedPageId,
  type TPageLanguages,
} from '@platform/utils/link-page-languages/link-page-languages';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TReferencedDocuments } from '@platform/utils/reference-candidate/reference-candidate';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type {
  TContentDocument,
  TMaybeUndefined,
} from '@shinefold/config/types';

export const loadLinkPageLanguages = async (
  { id: tenantId, locale }: Pick<TPlatformTenant, 'id' | 'locale'>,
  document: TContentDocument,
  referencedDocuments: TReferencedDocuments,
  offered: readonly TLocaleIsoCode[],
): Promise<TMaybeUndefined<TPageLanguages>> => {
  const pageId = linkNotedPageId(document, referencedDocuments, offered);

  if (!pageId) return undefined;

  try {
    return {
      pageId,
      languages: await listPageLanguages(tenantId, pageId, locale),
    };
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.PAGE_LANGUAGES_FAILED, {
      tenantId,
      pageId,
      ...toLoggableError(error),
    });
    return undefined;
  }
};
