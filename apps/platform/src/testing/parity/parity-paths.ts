import { readFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Loaded by vitest.config.ts, which resolves no workspace alias, so these paths cannot come from @platform/constants.
const REPORT_DIRECTORY = 'parity-report';
const RESULTS_DIRECTORY = 'results';
const PARENT_SEGMENT = '..';

const PLATFORM_ROOT = fileURLToPath(new URL('../../..', import.meta.url));

const REPO_ROOT = join(PLATFORM_ROOT, PARENT_SEGMENT, PARENT_SEGMENT);

export const PARITY_REPORT_PATH = join(PLATFORM_ROOT, REPORT_DIRECTORY);

export const PARITY_RESULTS_PATH = join(PARITY_REPORT_PATH, RESULTS_DIRECTORY);

export const readParityText = (path: string) => readFile(path, 'utf8');

export const readRepoFile = (repoPath: string) => {
  const path = resolve(REPO_ROOT, repoPath);
  if (relative(REPO_ROOT, path).startsWith(PARENT_SEGMENT)) {
    throw new Error(`${repoPath} is outside the repository.`);
  }
  return readParityText(path);
};
