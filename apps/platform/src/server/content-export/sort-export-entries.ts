import { toAssetReference } from '@platform/utils/reference-value/reference-value';
import { SANITY_SYSTEM_FIELD } from '@shinefold/config/constants';
import type { TContentDocument } from '@shinefold/config/types';
import { isPlainObject, isString } from '@shinefold/utils/primitives';
import {
  isVersionId,
  toPublishedId,
} from '@shinefold/utils/sanity-document-id';
import { mapValues, omit, values } from 'remeda';

import { exportAssetIdOfUrl } from './export-asset-id';

export type TExportDocuments = {
  published: TContentDocument[];
  drafts: TContentDocument[];
  skipped: number;
};

const SYSTEM_ID_PREFIX = '_.';
const SKIPPED_TYPE_PREFIXES = ['sanity.', 'system.'];
const EXPORT_ASSET_FIELD = '_sanityAsset';

const isExportDocument = (entry: unknown): entry is TContentDocument =>
  isPlainObject(entry) && isString(entry['_id']) && isString(entry['_type']);

const isSkipped = ({ _id, _type }: TContentDocument): boolean =>
  isVersionId(_id) ||
  _id.startsWith(SYSTEM_ID_PREFIX) ||
  SKIPPED_TYPE_PREFIXES.some((prefix) => _type.startsWith(prefix));

// An export replaces each asset reference with the file's path in the archive; the reference is rebuilt from it so the document points at the asset row.
const restoreAssetReferences = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(restoreAssetReferences);
  return isPlainObject(value) ? restoreObjectAssetReferences(value) : value;
};

const restoreObjectAssetReferences = (
  value: Readonly<Record<string, unknown>>,
): Record<string, unknown> => {
  const fields = mapValues(value, restoreAssetReferences);
  const url = value[EXPORT_ASSET_FIELD];
  const assetId = isString(url) ? exportAssetIdOfUrl(url) : undefined;
  if (!assetId) return fields;

  return {
    ...omit(fields, [EXPORT_ASSET_FIELD]),
    asset: toAssetReference(assetId),
  };
};

const toStoreDocument = (document: TContentDocument): TContentDocument => ({
  ...restoreObjectAssetReferences(omit(document, values(SANITY_SYSTEM_FIELD))),
  _id: toPublishedId(document._id),
  _type: document._type,
});

export const sortExportEntries = (
  entries: readonly unknown[],
): TExportDocuments => {
  const sorted: TExportDocuments = { published: [], drafts: [], skipped: 0 };

  for (const entry of entries) {
    if (!isExportDocument(entry) || isSkipped(entry)) {
      sorted.skipped += 1;
    } else if (toPublishedId(entry._id) !== entry._id) {
      sorted.drafts.push(toStoreDocument(entry));
    } else {
      sorted.published.push(toStoreDocument(entry));
    }
  }

  return sorted;
};
