'use server';

import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import { requireContentEditor } from '@platform/server/auth/require-content-editor';
import { buildContentModelContext } from '@platform/server/content-editor/build-content-model-context';
import { documentTitlePathsByType } from '@platform/server/content-editor/list-content-rows';
import {
  countPageUses,
  listModuleUses,
} from '@platform/server/content-editor/load-module-section-uses';
import { tenantContentLanguages } from '@platform/server/content-editor/tenant-content-languages';
import { moduleTypeLock } from '@platform/utils/content-field-lock/content-field-lock';
import { listRowLanguages } from '@platform/utils/content-list-row/content-list-row';
import { toLoggableError } from '@platform/utils/loggable-error/loggable-error';
import { logger } from '@platform/utils/logger/logger';
import { findModuleType } from '@platform/utils/module-kind-groups/module-kind-groups';
import {
  type TReferenceCandidate,
  toReferenceCandidate,
} from '@platform/utils/reference-candidate/reference-candidate';
import type { TLocaleIsoCode, TModuleType } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { sortBy } from 'remeda';
import { z } from 'zod';

const listLibraryModulesInputSchema = z.object({
  tenantId: z.uuid(),
  types: z.array(z.string().min(1)).min(1),
});

export type TLibraryModule = TReferenceCandidate & {
  type: TModuleType;
  languages: TLocaleIsoCode[];
  missingLanguages: TLocaleIsoCode[];
  useCount: number;
};

export type TListLibraryModulesResult =
  { isLoaded: true; modules: TLibraryModule[] } | { isLoaded: false };

export type TListLibraryModules = (
  types: readonly string[],
) => Promise<TListLibraryModulesResult>;

export const listLibraryModulesAction = async (
  tenantId: string,
  types: readonly string[],
): Promise<TListLibraryModulesResult> => {
  const parsed = listLibraryModulesInputSchema.safeParse({ tenantId, types });
  if (!parsed.success) return { isLoaded: false };

  const { tenant } = await requireContentEditor(parsed.data.tenantId);
  const contentLanguages = tenantContentLanguages(tenant);

  try {
    const modelContext = await buildContentModelContext(tenant);
    const moduleTypes = parsed.data.types.filter(
      (type) => findModuleType(type) && !moduleTypeLock(type, modelContext),
    );
    const rows = await queries.contentDocuments.listContentDocumentRows(
      tenant.id,
      documentTitlePathsByType(moduleTypes),
      {},
      contentLanguages,
    );
    const ids = rows.map(({ id }) => id);
    const uses = hasArrayGotItems(ids)
      ? countPageUses(await listModuleUses(tenant.id, ids), new Set())
      : {};
    const modules = rows.flatMap((row): TLibraryModule[] => {
      const type = findModuleType(row.type);

      return type
        ? [
            {
              ...toReferenceCandidate(row, tenant.locale),
              type,
              languages: listRowLanguages(row, [], contentLanguages),
              missingLanguages: row.missingLanguages ?? [],
              useCount: uses[row.id] ?? 0,
            },
          ]
        : [];
    });

    return {
      isLoaded: true,
      modules: sortBy(modules, ({ title }) => title ?? ''),
    };
  } catch (error) {
    logger.error(CONTENT_EDITOR_LOG.MODULE_LIBRARY_FAILED, {
      tenantId: tenant.id,
      ...toLoggableError(error),
    });
    return { isLoaded: false };
  }
};
