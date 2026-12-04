import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import { inPlaceTypesOf } from '@platform/utils/content-editor-section/content-editor-section';
import { TEMPLATE_TYPE_PREFIX } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TContentCopy } from '@shinefold/db/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { groupBy } from 'remeda';

type TReferrerUse = { referrerId: string; targetId: string };

export const MODULE_TYPES = inPlaceTypesOf(CONTENT_SECTION.PAGES);

const holdsSections = (type: string) =>
  !type.startsWith(TEMPLATE_TYPE_PREFIX) && !MODULE_TYPES.includes(type);

export const readCopies = async (
  tenantId: string,
  ids: string[],
  copies: readonly TContentCopy[],
): Promise<Partial<Record<string, TContentDocument[]>>> => {
  if (!hasArrayGotItems(ids)) return {};

  const entriesByCopy = await Promise.all(
    copies.map((copy) =>
      queries.contentDocuments.getContentDocuments(tenantId, ids, copy),
    ),
  );

  return groupBy(
    entriesByCopy.flat().map(({ document }) => document),
    ({ _id }) => _id,
  );
};

export const listUses = async (
  tenantId: string,
  ids: string[],
  copies: readonly TContentCopy[],
) => {
  const usesByCopy = await Promise.all(
    copies.map((copy) =>
      queries.contentDocuments.listContentDocumentUses(tenantId, ids, copy, {}),
    ),
  );

  return ids.flatMap((targetId) =>
    usesByCopy.flatMap((uses) => {
      const { referrers = [], templatePages = [] } = uses[targetId] ?? {};

      return [
        ...referrers.map(({ id, type }) => ({
          id,
          type,
          targetId,
          isThroughTemplate: false,
        })),
        ...templatePages.map(({ id, type, templateId }) => ({
          id,
          type,
          targetId: templateId,
          isThroughTemplate: true,
        })),
      ];
    }),
  );
};

export const documentsUsingModules = async (
  tenantId: string,
  moduleIds: string[],
  copies: readonly TContentCopy[],
): Promise<TReferrerUse[]> => {
  if (!hasArrayGotItems(moduleIds)) return [];

  const uses = await listUses(tenantId, moduleIds, copies);

  return uses
    .filter(({ type }) => holdsSections(type))
    .map(({ id, targetId }) => ({ referrerId: id, targetId }));
};
