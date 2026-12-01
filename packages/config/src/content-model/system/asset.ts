import { contentType, field } from '@shinefold/config/content-model/format';

import { CONTENT_TYPE_KIND, DOCUMENT_KIND } from '@shinefold/config/constants';

const ASSET_SOURCE_DATA_TYPE = 'sanity.assetSourceData';

const describedFields = [
  'originalFilename',
  'label',
  'title',
  'description',
  'altText',
  'sha1hash',
  'extension',
  'mimeType',
].map((name) => field.string(name));

const locatedFields = ['assetId', 'uploadId', 'path', 'url'].map((name) =>
  field.string(name),
);

const sourceField = () =>
  field.named(ASSET_SOURCE_DATA_TYPE, { name: 'source' });

export const assetSourceDataType = contentType({
  name: ASSET_SOURCE_DATA_TYPE,
  kind: CONTENT_TYPE_KIND.OBJECT,
  fields: ['name', 'id', 'url'].map((name) => field.string(name)),
});

export const imageAssetType = contentType({
  name: 'sanity.imageAsset',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  fields: [
    ...describedFields,
    field.number('size'),
    ...locatedFields,
    field.named('sanity.imageMetadata', { name: 'metadata' }),
    sourceField(),
  ],
});

export const fileAssetType = contentType({
  name: 'sanity.fileAsset',
  kind: CONTENT_TYPE_KIND.DOCUMENT,
  documentKind: DOCUMENT_KIND.SHARED,
  fields: [
    ...describedFields,
    field.number('size'),
    ...locatedFields,
    sourceField(),
  ],
});
