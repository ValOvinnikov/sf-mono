import type { TMaybeUndefined } from '@shinefold/config/types';

const FILE_EXTENSION = /\.(\w+)$/;
const SANITY_ASSET_URL = /^(\w+)@file:\/\/\.\/\w+\/([^/]+)$/;

// Sanity's asset ids are the stored file's name with its extension dash-joined: `images/abc-10x20.png` is `image-abc-10x20-png`.
export const toExportAssetId = (kind: string, filename: string): string =>
  `${kind}-${filename.replace(FILE_EXTENSION, '-$1')}`;

export const toExportAssetFolder = (kind: string): string => `${kind}s`;

export const exportAssetIdOfUrl = (url: string): TMaybeUndefined<string> => {
  const [, kind, filename] = SANITY_ASSET_URL.exec(url) ?? [];

  return kind && filename ? toExportAssetId(kind, filename) : undefined;
};
