import 'server-only';

import { MODULE_TYPES } from '@platform/constants/content-section-editors';
import { TEMPLATE_TYPE_PREFIX } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import type { TContentCopy } from '@shinefold/db/constants';
import { hasArrayGotItems, isOneOf } from '@shinefold/utils/primitives';
import { groupBy } from 'remeda';

type TReferrerUse = { referrerId: string; targetId: string };

const holdsSections = (type: string) =>
  !type.startsWith(TEMPLATE_TYPE_PREFIX) && !isOneOf(MODULE_TYPES, type);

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
