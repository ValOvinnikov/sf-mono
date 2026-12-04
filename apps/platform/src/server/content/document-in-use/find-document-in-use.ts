import 'server-only';

import {
  DOCUMENT_IN_USE_ACTION,
  type TDocumentInUseAction,
} from '@platform/constants/content-revert';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { queries } from '@shinefold/db';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { hasArrayGotItems } from '@shinefold/utils/primitives';
import { groupBy, unique, uniqueBy } from 'remeda';

import {
  documentInUsePlaces,
  type TDocumentInUsePlace,
} from './document-in-use-places';
import { listUses, MODULE_TYPES, pagesUsingModules } from './document-uses';

type TDocumentInUseQuery = {
  tenantId: string;
  defaultLanguage: TLocaleIsoCode;
  documentId: string;
  action: TDocumentInUseAction;
};

const COPIES_READ = {
  [DOCUMENT_IN_USE_ACTION.DELETE]: [CONTENT_COPY.DRAFT, CONTENT_COPY.PUBLISHED],
  [DOCUMENT_IN_USE_ACTION.UNPUBLISH]: [CONTENT_COPY.PUBLISHED],
} as const satisfies Record<TDocumentInUseAction, readonly TContentCopy[]>;

const readCopies = async (
  tenantId: string,
  ids: string[],
  copies: readonly TContentCopy[],
): Promise<Partial<Record<string, TContentDocument[]>>> => {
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

export const findDocumentInUse = async ({
  tenantId,
  defaultLanguage,
  documentId,
  action,
}: TDocumentInUseQuery): Promise<TDocumentInUsePlace[]> => {
  const copies = COPIES_READ[action];
  const directUses = (await listUses(tenantId, [documentId], copies)).filter(
    ({ isThroughTemplate }) => !isThroughTemplate,
  );
  const moduleIds = directUses
    .filter(({ type }) => MODULE_TYPES.includes(type))
    .map(({ id }) => id);
  const referrerUses = uniqueBy(
    [
      ...directUses
        .filter(({ type }) => !MODULE_TYPES.includes(type))
        .map(({ id }) => ({ referrerId: id, targetId: documentId })),
      ...(await pagesUsingModules(tenantId, moduleIds, copies)),
    ],
    ({ referrerId, targetId }) => `${referrerId}:${targetId}`,
  );
  if (!hasArrayGotItems(referrerUses)) return [];

  const copiesById = await readCopies(
    tenantId,
    unique(referrerUses.map(({ referrerId }) => referrerId)),
    copies,
  );

  return uniqueBy(
    referrerUses.flatMap(({ referrerId, targetId }) =>
      documentInUsePlaces(
        copiesById[referrerId] ?? [],
        targetId,
        defaultLanguage,
      ),
    ),
    ({ documentId: placeId, fieldPath }) => `${placeId}:${fieldPath}`,
  );
};
