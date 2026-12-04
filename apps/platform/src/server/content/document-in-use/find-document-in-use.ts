import 'server-only';

import {
  DOCUMENT_IN_USE_ACTION,
  type TDocumentInUseAction,
} from '@platform/constants/content-revert';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { queries } from '@shinefold/db';
import { CONTENT_COPY, type TContentCopy } from '@shinefold/db/constants';
import { isDefined, unique } from 'remeda';

import {
  documentInUsePlaces,
  type TDocumentInUsePlace,
} from './document-in-use-places';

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

const listReferrerIds = async (
  tenantId: string,
  documentId: string,
  copies: readonly TContentCopy[],
): Promise<string[]> => {
  const usesByCopy = await Promise.all(
    copies.map((copy) =>
      queries.contentDocuments.listContentDocumentUses(
        tenantId,
        [documentId],
        copy,
        {},
      ),
    ),
  );

  return unique(
    usesByCopy.flatMap((uses) =>
      (uses[documentId]?.referrers ?? []).map(({ id }) => id),
    ),
  );
};

const readReferrerCopies = async (
  tenantId: string,
  referrerId: string,
  copies: readonly TContentCopy[],
) => {
  const entries = await Promise.all(
    copies.map((copy) =>
      queries.contentDocuments.getContentDocument(tenantId, referrerId, copy),
    ),
  );

  return entries.filter(isDefined).map(({ document }) => document);
};

export const findDocumentInUse = async ({
  tenantId,
  defaultLanguage,
  documentId,
  action,
}: TDocumentInUseQuery): Promise<TDocumentInUsePlace[]> => {
  const copies = COPIES_READ[action];
  const referrerIds = await listReferrerIds(tenantId, documentId, copies);
  const referrers = await Promise.all(
    referrerIds.map((referrerId) =>
      readReferrerCopies(tenantId, referrerId, copies),
    ),
  );

  return referrers.flatMap((referrerCopies) =>
    documentInUsePlaces(referrerCopies, documentId, defaultLanguage),
  );
};
