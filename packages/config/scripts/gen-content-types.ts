import { builtInContentTypes } from '@shinefold/config/content-model/built-in';
import {
  BASELINE_TYPES_REPO_PATH,
  CONTENT_TYPES_CHECK_REPO_PATH,
  CONTENT_TYPES_REPO_PATH,
  formatContentTypes,
  formatContentTypesCheck,
  generateContentTypeSources,
  readExportedTypeNames,
} from '@shinefold/config/content-model/generate';
import { contentTypes } from '@shinefold/config/content-model/registry';

import { readRepoFile, writeRepoFile } from './repo-file';

const types = generateContentTypeSources([
  ...builtInContentTypes,
  ...contentTypes,
]);

writeRepoFile(CONTENT_TYPES_REPO_PATH, formatContentTypes(types));
writeRepoFile(
  CONTENT_TYPES_CHECK_REPO_PATH,
  formatContentTypesCheck(
    types,
    readExportedTypeNames(readRepoFile(BASELINE_TYPES_REPO_PATH)),
  ),
);
