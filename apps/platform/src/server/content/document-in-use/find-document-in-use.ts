import 'server-only';

import {
  DOCUMENT_IN_USE_ACTION,
  type TDocumentInUseAction,
} from '@platform/constants/content-revert';
import { MODULE_TYPES } from '@platform/constants/content-section-editors';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { hasArrayGotItems, isOneOf } from '@shinefold/utils/primitives';
import { unique, uniqueBy } from 'remeda';

import {
  documentInUsePlaces,
  type TDocumentInUsePlace,
} from './document-in-use-places';
import { documentsUsingModules, listUses, readCopies } from './document-uses';
import { strongReferencePaths } from './strong-reference-paths';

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
  const directCopies = await readCopies(
    tenantId,
    unique(directUses.map(({ id }) => id)),
    copies,
  );
  const isModule = (type: string) => isOneOf(MODULE_TYPES, type);
  const moduleIds = unique(
    directUses.filter(({ type }) => isModule(type)).map(({ id }) => id),
  ).filter((id) =>
    (directCopies[id] ?? []).some((copy) =>
      hasArrayGotItems(strongReferencePaths(copy, documentId)),
    ),
  );
  const moduleUses = await documentsUsingModules(tenantId, moduleIds, copies);
  const holderCopies = await readCopies(
    tenantId,
    unique(moduleUses.map(({ referrerId }) => referrerId)),
    copies,
  );

  return uniqueBy(
    [
      ...unique(
        directUses.filter(({ type }) => !isModule(type)).map(({ id }) => id),
      ).flatMap((id) =>
        documentInUsePlaces(
          directCopies[id] ?? [],
          documentId,
          defaultLanguage,
        ),
      ),
      ...moduleUses.flatMap(({ referrerId, targetId }) =>
        documentInUsePlaces(
          holderCopies[referrerId] ?? [],
          targetId,
          defaultLanguage,
        ),
      ),
    ],
    ({ documentId: placeId, fieldPath }) => `${placeId}:${fieldPath}`,
  );
};
