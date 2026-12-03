import { pathToFileURL } from 'node:url';

import { isUndefined } from '@shinefold/utils/primitives';

export const isDirectRun = (importMetaUrl: string): boolean => {
  const [, entry] = process.argv;
  return !isUndefined(entry) && importMetaUrl === pathToFileURL(entry).href;
};
