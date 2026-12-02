import { readFileSync, writeFileSync } from 'node:fs';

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

const repoUrl = (path: string): URL =>
  new URL(`../../../${path}`, import.meta.url);

const types = generateContentTypeSources([
  ...builtInContentTypes,
  ...contentTypes,
]);
const baselineNames = readExportedTypeNames(
  readFileSync(repoUrl(BASELINE_TYPES_REPO_PATH), 'utf8'),
);

writeFileSync(repoUrl(CONTENT_TYPES_REPO_PATH), formatContentTypes(types));
writeFileSync(
  repoUrl(CONTENT_TYPES_CHECK_REPO_PATH),
  formatContentTypesCheck(types, baselineNames),
);
