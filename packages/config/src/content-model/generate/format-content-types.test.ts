import { builtInContentTypes } from '@shinefold/config/content-model/built-in';
import { contentTypes } from '@shinefold/config/content-model/registry';

import { readRepoFile } from '@shinefold/config/testing/theme-css';

import {
  BASELINE_TYPES_REPO_PATH,
  CONTENT_TYPES_CHECK_REPO_PATH,
  CONTENT_TYPES_REPO_PATH,
  formatContentTypes,
  formatContentTypesCheck,
  readExportedTypeNames,
} from './format-content-types';
import { generateContentTypeSources } from './generate-content-types';

const types = generateContentTypeSources([
  ...builtInContentTypes,
  ...contentTypes,
]);

describe('the generated content types', () => {
  it.each([
    [CONTENT_TYPES_REPO_PATH, () => formatContentTypes(types)],
    [
      CONTENT_TYPES_CHECK_REPO_PATH,
      () =>
        formatContentTypesCheck(
          types,
          readExportedTypeNames(readRepoFile(BASELINE_TYPES_REPO_PATH)),
        ),
    ],
  ])(
    '%s matches the generator, so run pnpm typegen after a description change',
    (path, format) => {
      expect(readRepoFile(path)).toBe(format());
    },
  );
});
