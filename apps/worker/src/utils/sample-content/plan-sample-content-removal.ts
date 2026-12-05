import { STARTER_DOCUMENT_IDS } from '@shinefold/config';
import type { TLocaleIsoCode } from '@shinefold/config/constants';
import { hasArrayGotItems, isUndefined } from '@shinefold/utils/primitives';

import {
  listDocumentReferences,
  type TDocumentReference,
} from './document-references';
import { listKeptSamples, type TKeptSample } from './kept-samples';
import type { TSampleDocument } from './sample-document';

export type TSampleContentSnapshot<TRevision> = {
  starterDocuments: TSampleDocument<TRevision>[];
  editedIds: Set<string>;
  referrers: TSampleDocument<TRevision>[];
  locale: TLocaleIsoCode;
};

type TSampleContentRemoval<TRevision> = {
  documentId: string;
  revision: TRevision;
};

type TSampleContentUnlink<TRevision> = TSampleContentRemoval<TRevision> & {
  field: string;
  keys: string[];
};

export type TSampleContentRemovalPlan<TRevision> = {
  removals: TSampleContentRemoval<TRevision>[];
  unlinks: TSampleContentUnlink<TRevision>[];
  keptEdited: TKeptSample[];
  keptReferenced: TKeptSample[];
};

const MODULES_FIELD = 'modules';

const UNLINKABLE_FIELD_BY_DOCUMENT_ID: Record<string, string> = {
  [STARTER_DOCUMENT_IDS.HOME_TEMPLATE]: MODULES_FIELD,
  [STARTER_DOCUMENT_IDS.HOME]: MODULES_FIELD,
  [STARTER_DOCUMENT_IDS.POST_INDEX_TEMPLATE]: MODULES_FIELD,
  [STARTER_DOCUMENT_IDS.NAVIGATION]: 'items',
};

type TOutsideReference<TRevision> = {
  document: TSampleDocument<TRevision>;
  reference: TDocumentReference;
};

function listOutsideReferences<TRevision>(
  documents: TSampleDocument<TRevision>[],
  removable: Set<string>,
): TOutsideReference<TRevision>[] {
  return documents
    .filter((document) => !removable.has(document.id))
    .flatMap((document) =>
      document.copies
        .flatMap(listDocumentReferences)
        .filter((reference) => removable.has(reference.targetId))
        .map((reference) => ({ document, reference })),
    );
}

function isUnlinkable<TRevision>(
  { document, reference: { arrayItem } }: TOutsideReference<TRevision>,
  removable: Set<string>,
): boolean {
  return (
    !isUndefined(arrayItem) &&
    UNLINKABLE_FIELD_BY_DOCUMENT_ID[document.id] === arrayItem.field &&
    arrayItem.targetIds.every((id) => removable.has(id))
  );
}

function listUnlinks<TRevision>(
  outsideReferences: TOutsideReference<TRevision>[],
): TSampleContentUnlink<TRevision>[] {
  const unlinks = new Map<string, TSampleContentUnlink<TRevision>>();
  const arrayItems = outsideReferences.flatMap(
    ({ document, reference: { arrayItem } }) =>
      arrayItem ? [{ document, arrayItem }] : [],
  );
  for (const { document, arrayItem } of arrayItems) {
    const { field, key } = arrayItem;
    const unlink = unlinks.get(document.id) ?? {
      documentId: document.id,
      revision: document.revision,
      field,
      keys: [],
    };
    if (!unlink.keys.includes(key)) unlink.keys.push(key);
    unlinks.set(document.id, unlink);
  }

  return [...unlinks.values()];
}

export function planSampleContentRemoval<TRevision>({
  starterDocuments,
  editedIds,
  referrers,
  locale,
}: TSampleContentSnapshot<TRevision>): TSampleContentRemovalPlan<TRevision> {
  const removable = new Set(
    starterDocuments.map(({ id }) => id).filter((id) => !editedIds.has(id)),
  );
  const documents = [...referrers, ...starterDocuments];
  const keptReferenced = new Set<string>();

  let blockedIds: string[];
  do {
    blockedIds = listOutsideReferences(documents, removable)
      .filter((outside) => !isUnlinkable(outside, removable))
      .map(({ reference }) => reference.targetId);
    for (const id of new Set(blockedIds)) {
      removable.delete(id);
      keptReferenced.add(id);
    }
  } while (hasArrayGotItems(blockedIds));

  return {
    removals: starterDocuments
      .filter(({ id }) => removable.has(id))
      .map(({ id, revision }) => ({ documentId: id, revision }))
      .sort((a, b) => a.documentId.localeCompare(b.documentId)),
    unlinks: listUnlinks(listOutsideReferences(documents, removable)),
    keptEdited: listKeptSamples(starterDocuments, editedIds, locale),
    keptReferenced: listKeptSamples(starterDocuments, keptReferenced, locale),
  };
}
