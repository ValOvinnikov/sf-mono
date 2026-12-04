import 'server-only';

import {
  readReferenceId,
  readReferenceMembers,
} from '@platform/utils/reference-value/reference-value';
import { TEMPLATE_TYPE_PREFIX } from '@shinefold/config/constants';
import { MODULES_FIELD } from '@shinefold/config/content-model';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY } from '@shinefold/db/constants';
import type { TContentDocumentUses } from '@shinefold/db/queries/content-documents';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { isDefined, mapValues, unique } from 'remeda';

export const countPageUses = (
  uses: Record<string, TContentDocumentUses>,
  ownIds: ReadonlySet<string>,
): Record<string, number> =>
  mapValues(
    uses,
    ({ referrers, templatePages }) =>
      unique(
        [
          ...referrers.filter(
            ({ type }) => !type.startsWith(TEMPLATE_TYPE_PREFIX),
          ),
          ...templatePages,
        ].map(({ id }) => id),
      ).filter((id) => !ownIds.has(id)).length,
  );

export const listModuleUses = (tenantId: string, moduleIds: string[]) =>
  queries.contentDocuments.listContentDocumentUses(
    tenantId,
    moduleIds,
    CONTENT_COPY.DRAFT,
    {},
  );

export const loadModuleSectionUses = async (
  tenantId: string,
  document: TContentDocument,
): Promise<Record<string, number>> => {
  const moduleIds = unique(
    readReferenceMembers(document[MODULES_FIELD])
      .map(readReferenceId)
      .filter(isDefined),
  );

  if (!hasArrayGotItems(moduleIds)) {
    return {};
  }

  const [uses, translations] = await Promise.all([
    listModuleUses(tenantId, moduleIds),
    queries.contentDocuments.listContentDocumentTranslations(
      tenantId,
      document._id,
    ),
  ]);

  return countPageUses(
    uses,
    new Set([document._id, ...translations.map(({ id }) => id)]),
  );
};
