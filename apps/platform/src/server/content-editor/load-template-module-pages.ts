import 'server-only';

import {
  NO_TEMPLATE_MODULE_PAGES,
  type TTemplateModulePages,
} from '@platform/components/features/content-editor/page-editor-view/template-module-pages';
import { listModuleUses } from '@platform/server/content-editor/load-module-section-uses';
import {
  MODULE_PLACE_TITLE_PATHS,
  toModuleUses,
} from '@platform/server/content-editor/module-uses';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { mapValues, pickBy } from 'remeda';

const SHARED_PAGE_COUNT = 2;

export const loadTemplateModulePages = async (
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>,
  moduleIds: string[],
): Promise<TTemplateModulePages> => {
  if (!hasArrayGotItems(moduleIds)) {
    return NO_TEMPLATE_MODULE_PAGES;
  }

  const uses = await listModuleUses(
    tenant.id,
    moduleIds,
    CONTENT_COPY.DRAFT,
    MODULE_PLACE_TITLE_PATHS,
  );
  const modulePages = pickBy(
    mapValues(uses, (use) => toModuleUses(use, tenant.locale).pages),
    (pages) => pages.length >= SHARED_PAGE_COUNT,
  );

  return {
    moduleUses: mapValues(modulePages, (pages) => pages.length),
    modulePages,
  };
};
