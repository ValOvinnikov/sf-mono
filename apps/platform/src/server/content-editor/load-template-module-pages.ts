import 'server-only';

import type { TSharedChangePage } from '@platform/server/content/publish-set/publish-set-types';
import { listModuleUses } from '@platform/server/content-editor/load-module-section-uses';
import type { TTemplateSections } from '@platform/server/content-editor/load-template-sections';
import {
  MODULE_PLACE_TITLE_PATHS,
  toModuleUses,
} from '@platform/server/content-editor/module-uses';
import type { TPlatformTenant } from '@platform/utils/platform-tenant/platform-tenant';
import type { TMaybeUndefined } from '@shinefold/config/types';
import { CONTENT_COPY } from '@shinefold/db/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { isDefined, mapValues, pickBy, unique } from 'remeda';

const SHARED_PAGE_COUNT = 2;

export type TTemplateModulePages = {
  moduleUses: Record<string, number>;
  modulePages: Record<string, TSharedChangePage[]>;
};

export const loadTemplateModulePages = async (
  tenant: Pick<TPlatformTenant, 'id' | 'locale'>,
  templates: readonly { sections: TMaybeUndefined<TTemplateSections> }[],
): Promise<TTemplateModulePages> => {
  const moduleIds = unique(
    templates.flatMap(({ sections }) =>
      [sections?.hero, ...(sections?.modules ?? [])]
        .filter(isDefined)
        .map(({ id }) => id),
    ),
  );

  if (!hasArrayGotItems(moduleIds)) {
    return { moduleUses: {}, modulePages: {} };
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
