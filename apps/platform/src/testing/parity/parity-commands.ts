import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Brings in the Playwright `page` on BrowserCommandContext.
import type {} from '@vitest/browser-playwright';
import type { BrowserCommand } from 'vitest/node';

import { PARITY_RESULTS_PATH, readRepoFile } from './parity-paths';
import type { TParityResult } from './parity-types';

declare module 'vitest/browser' {
  // eslint-disable-next-line @typescript-eslint/naming-convention -- augments Vitest's own interface name
  interface BrowserCommands {
    readParityBoard: (repoPath: string) => Promise<string>;
    writeParityResult: (result: TParityResult) => Promise<void>;
    emulateReducedMotion: (isReduced: boolean) => Promise<void>;
  }
}

const readParityBoard: BrowserCommand<[string], Promise<string>> = (
  _context,
  repoPath,
) => readRepoFile(repoPath);

const writeParityResult: BrowserCommand<[TParityResult], Promise<void>> = (
  _context,
  result,
) =>
  writeFile(
    join(PARITY_RESULTS_PATH, `${randomUUID()}.json`),
    JSON.stringify(result),
  );

const emulateReducedMotion: BrowserCommand<[boolean], Promise<void>> = (
  { page },
  isReduced,
) =>
  page.emulateMedia({ reducedMotion: isReduced ? 'reduce' : 'no-preference' });

export const parityCommands = {
  readParityBoard,
  writeParityResult,
  emulateReducedMotion,
};
