import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Loaded by vitest.config.ts, which resolves no workspace alias, so these paths cannot come from @platform/constants.
const BOARD_DIRECTORY = 'docs/design-reference/content-editor';
const REPORT_DIRECTORY = 'parity-report';
const RESULTS_DIRECTORY = 'results';

const PLATFORM_ROOT = fileURLToPath(new URL('../../..', import.meta.url));

const REPO_ROOT = join(PLATFORM_ROOT, '..', '..');

const PARITY_BOARDS_PATH = join(REPO_ROOT, BOARD_DIRECTORY);

export const PARITY_REPORT_PATH = join(PLATFORM_ROOT, REPORT_DIRECTORY);

export const PARITY_RESULTS_PATH = join(PARITY_REPORT_PATH, RESULTS_DIRECTORY);

export const readParityText = (path: string) => readFile(path, 'utf8');

export const readBoardFile = (file: string) =>
  readParityText(join(PARITY_BOARDS_PATH, basename(file)));
