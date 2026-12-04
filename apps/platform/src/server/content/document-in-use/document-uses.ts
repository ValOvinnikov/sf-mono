import 'server-only';

import { CONTENT_SECTION } from '@platform/constants/content-editor';
import {
  contentSectionOfType,
  inPlaceTypesOf,
} from '@platform/utils/content-editor-section/content-editor-section';
import { queries } from '@shinefold/db';
import type { TContentCopy } from '@shinefold/db/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';

type TReferrerUse = { referrerId: string; targetId: string };

export const MODULE_TYPES = inPlaceTypesOf(CONTENT_SECTION.PAGES);

const isPageType = (type: string) =>
  contentSectionOfType(type) === CONTENT_SECTION.PAGES;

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

export const pagesUsingModules = async (
  tenantId: string,
  moduleIds: string[],
  copies: readonly TContentCopy[],
): Promise<TReferrerUse[]> => {
  if (!hasArrayGotItems(moduleIds)) return [];

  const uses = await listUses(tenantId, moduleIds, copies);

  return uses
    .filter(({ type }) => isPageType(type))
    .map(({ id, targetId }) => ({ referrerId: id, targetId }));
};
