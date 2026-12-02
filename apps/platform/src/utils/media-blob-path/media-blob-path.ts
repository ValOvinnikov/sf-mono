import { MEDIA_FILENAME_MAX_LENGTH } from '@platform/constants/media';
import { hasLength } from '@shinefold/utils/primitives';

const PATH_SEPARATOR = /[/\\]/;

export const toMediaFilename = (name: string): string =>
  (name.split(PATH_SEPARATOR).at(-1) ?? '').slice(0, MEDIA_FILENAME_MAX_LENGTH);

const mediaBlobPrefix = (tenantId: string): string =>
  `tenants/${tenantId}/media/`;

export const mediaBlobPathname = (tenantId: string, name: string): string =>
  `${mediaBlobPrefix(tenantId)}${toMediaFilename(name)}`;

// Blob adds a random suffix to the stored name, so only the folder and a single segment are checked, never the name's length.
export const isMediaBlobPathname = (
  tenantId: string,
  pathname: string,
): boolean => {
  const prefix = mediaBlobPrefix(tenantId);
  if (!pathname.startsWith(prefix)) return false;
  const filename = pathname.slice(prefix.length);
  return hasLength(filename) && !PATH_SEPARATOR.test(filename);
};
